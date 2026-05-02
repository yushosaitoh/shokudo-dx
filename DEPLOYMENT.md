# 食堂DX - デプロイ手順書

## 概要

食堂DX は React 19 + Tailwind 4 + Express 4 + tRPC 11 + Drizzle ORM で構成された SaaS アプリケーションです。本手順書は本番環境へのデプロイ手順を記載しています。

---

## 前提条件

- Node.js 22.13.0 以上
- MySQL 8.0 以上（または TiDB）
- Stripe アカウント（支払い処理用）
- Manus OAuth 認証設定済み

---

## 環境変数設定

### 必須環境変数

本番環境では、以下の環境変数を設定してください。

#### データベース

```bash
DATABASE_URL=mysql://user:password@host:port/database
```

**例（TiDB）:**
```bash
DATABASE_URL=mysql://root:password@tidb-host:4000/shokudo_dx
```

#### 認証・セッション

```bash
JWT_SECRET=your-jwt-secret-key-min-32-chars
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://oauth.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
OWNER_OPEN_ID=your-owner-open-id
OWNER_NAME=Your Name
```

#### Stripe 決済

```bash
STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxxxxxxxxxxxxx
```

**取得方法:**
1. [Stripe ダッシュボード](https://dashboard.stripe.com) にログイン
2. 左メニュー → 「開発者」→ 「API キー」
3. 本番環境の Secret Key と Publishable Key をコピー

#### Manus ビルトイン API

```bash
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-api-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
```

#### 分析・通知（オプション）

```bash
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-website-id
```

#### アプリケーション設定

```bash
VITE_APP_TITLE=食堂DX - AI経理自動化サービス
VITE_APP_LOGO=https://your-cdn.com/logo.png
```

---

## デプロイ手順

### 1. リポジトリのクローン

```bash
git clone https://github.com/your-org/shokudo-dx.git
cd shokudo-dx
```

### 2. 依存関係のインストール

```bash
pnpm install
```

### 3. データベースマイグレーション

```bash
# スキーマの生成とマイグレーション
pnpm db:push
```

**確認:**
```bash
# マイグレーション状態の確認
pnpm db:push --dry-run
```

### 4. 本番ビルド

```bash
pnpm build
```

**出力ファイル:**
- `dist/public/` - フロントエンド静的ファイル
- `dist/index.js` - バックエンドサーバー

### 5. サーバー起動

```bash
# 本番環境で起動
NODE_ENV=production node dist/index.js
```

**ポート:** デフォルトは `3000` です。環境変数で変更可能：
```bash
PORT=8080 NODE_ENV=production node dist/index.js
```

---

## Stripe Webhook 設定

### 1. Webhook エンドポイント登録

1. [Stripe ダッシュボード](https://dashboard.stripe.com) にログイン
2. 左メニュー → 「開発者」→ 「Webhook」
3. 「エンドポイントを追加」をクリック
4. 以下の URL を入力：

```
https://your-domain.com/api/trpc/stripe.webhook
```

### 2. イベント選択

以下のイベントを選択：

- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `charge.succeeded`
- `charge.failed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

### 3. Webhook シグネチャ署名

1. Webhook 登録後、署名キー（Signing Secret）をコピー
2. 環境変数に追加：

```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 本番環境チェックリスト

### セキュリティ

- [ ] `JWT_SECRET` が 32 文字以上の強力なランダム文字列
- [ ] `STRIPE_SECRET_KEY` が本番環境キー（`sk_live_` で始まる）
- [ ] データベース接続が SSL/TLS で暗号化
- [ ] HTTPS 強制設定済み
- [ ] CORS 設定が本番ドメインのみに限定

### パフォーマンス

- [ ] CDN で静的ファイルを配信
- [ ] データベース接続プーリング設定済み
- [ ] キャッシュヘッダー設定済み
- [ ] ログレベルが `error` に設定

### 監視・ロギング

- [ ] エラーログ収集設定済み（Sentry など）
- [ ] アプリケーションメトリクス監視設定済み
- [ ] ヘルスチェックエンドポイント確認
- [ ] アラート設定済み

### データベース

- [ ] バックアップ設定済み
- [ ] 定期的なバックアップテスト実施
- [ ] マイグレーション成功確認
- [ ] インデックス最適化完了

### 支払い処理

- [ ] Stripe テストモードから本番モードへの切り替え確認
- [ ] Webhook エンドポイント登録確認
- [ ] 試験決済実施（テストカード使用）
- [ ] 決済成功時のメール送信確認

---

## トラブルシューティング

### ビルドエラー

```bash
# キャッシュをクリア
rm -rf node_modules .pnpm-store dist
pnpm install
pnpm build
```

### データベース接続エラー

```bash
# 接続確認
mysql -h host -u user -p -e "SELECT 1;"
```

### Stripe 統合エラー

```bash
# Stripe キーの確認
echo $STRIPE_SECRET_KEY
echo $STRIPE_PUBLISHABLE_KEY

# テスト決済の実施
curl -X POST https://api.stripe.com/v1/payment_intents \
  -u sk_test_xxx: \
  -d "amount=1000" \
  -d "currency=jpy"
```

### OAuth 認証エラー

```bash
# OAuth 設定確認
echo $VITE_APP_ID
echo $OAUTH_SERVER_URL
```

---

## 本番環境での運用

### ログ監視

```bash
# リアルタイムログ表示
tail -f /var/log/shokudo-dx/app.log

# エラーログのみ表示
grep "ERROR" /var/log/shokudo-dx/app.log
```

### パフォーマンス監視

```bash
# メモリ使用量確認
ps aux | grep "node dist/index.js"

# ディスク使用量確認
df -h
```

### 定期メンテナンス

- **日次:** ログ確認、エラーアラート確認
- **週次:** バックアップ確認、パフォーマンスレビュー
- **月次:** セキュリティアップデート確認、依存関係更新

---

## ローリングアップデート手順

```bash
# 1. 新バージョンのビルド
pnpm build

# 2. 既存サーバーの停止（段階的）
# - ロードバランサーから該当インスタンスを削除
# - 既存接続の完了を待機（タイムアウト: 30秒）

# 3. 新バージョンの起動
NODE_ENV=production node dist/index.js

# 4. ヘルスチェック確認
curl http://localhost:3000/health

# 5. ロードバランサーに追加
```

---

## サポート

問題が発生した場合は、以下のリソースを参照してください：

- [Stripe ドキュメント](https://stripe.com/docs)
- [Manus OAuth ドキュメント](https://docs.manus.im)
- [Drizzle ORM ドキュメント](https://orm.drizzle.team)
- [tRPC ドキュメント](https://trpc.io)

---

**最終更新:** 2026年5月1日
**バージョン:** 1.0.0
