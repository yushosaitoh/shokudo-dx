import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      // Admin ユーザーに自動的にプレミアムプランを付与
      const userRecord = await db.getUserByOpenId(userInfo.openId);
      if (userRecord && userRecord.role === 'admin') {
        // 初回ログインまたは既存プランを常にプレミアムに更新
        try {
          await db.upsertSubscription(userRecord.id, {
            planId: 'premium',
            status: 'active',
            monthlyInvoiceLimit: 999999, // 無制限
            currentPeriodStart: Date.now(),
            currentPeriodEnd: Date.now() + ONE_YEAR_MS, // 1年間
          });
          console.log(`[OAuth] Admin user ${userInfo.openId} granted premium plan`);
        } catch (subError) {
          console.error(`[OAuth] Failed to grant premium plan to admin ${userInfo.openId}:`, subError);
          // エラーが発生してもセッションは作成（ユーザーはログインできるが、プランは作成されない）
        }
      } else if (userRecord) {
        // 通常ユーザーは初回ログイン時のみライトプランを作成
        try {
          const existingSubscription = await db.getSubscription(userRecord.id);
          if (!existingSubscription) {
            await db.upsertSubscription(userRecord.id, {
              planId: 'light',
              status: 'trialing',
              monthlyInvoiceLimit: 30,
              currentPeriodStart: Date.now(),
              currentPeriodEnd: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7日間トライアル
            });
            console.log(`[OAuth] Regular user ${userInfo.openId} granted light trial plan`);
          }
        } catch (subError) {
          console.error(`[OAuth] Failed to grant trial plan to user ${userInfo.openId}:`, subError);
          // エラーが発生してもセッションは作成
        }
      }

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      // ログイン成功後はダッシュボードにリダイレクト
      res.redirect(302, "/dashboard");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      // エラーが発生してもホームページにリダイレクト（ユーザーが操作を再試行できるように）
      res.redirect(302, "/?oauth_error=1");
    }
  });
}
