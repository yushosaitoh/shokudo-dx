import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";
import {
  createInvoice,
  deleteInvoice,
  getInvoiceById,
  getInvoices,
  updateInvoice,
} from "../db";

const CATEGORIES = [
  "食材仕入",
  "飲料仕入",
  "消耗品費",
  "水道光熱費",
  "通信費",
  "広告宣伝費",
  "修繕費",
  "その他",
] as const;

export const invoicesRouter = router({
  // List invoices with optional filters
  list: protectedProcedure
    .input(z.object({
      status: z.enum(["processing", "completed", "failed", "pending"]).optional(),
      category: z.string().optional(),
      from: z.string().optional(),
      to: z.string().optional(),
      limit: z.number().min(1).max(200).default(100),
      offset: z.number().min(0).default(0),
    }).optional())
    .query(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      return getInvoices(userId, input);
    }),

  // Get single invoice
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const invoice = await getInvoiceById(input.id, ctx.user.id);
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND", message: "請求書が見つかりません" });
      return invoice;
    }),

  // Create invoice manually
  create: protectedProcedure
    .input(z.object({
      invoiceNumber: z.string().optional(),
      vendorName: z.string().optional(),
      amount: z.string().optional(),
      taxAmount: z.string().optional(),
      totalAmount: z.string().optional(),
      invoiceDate: z.string().optional(),
      dueDate: z.string().optional(),
      category: z.enum(CATEGORIES).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return createInvoice({
        userId: ctx.user.id,
        ...input,
        status: "pending",
      });
    }),

  // Update invoice
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      invoiceNumber: z.string().optional(),
      vendorName: z.string().optional(),
      amount: z.string().optional(),
      taxAmount: z.string().optional(),
      totalAmount: z.string().optional(),
      invoiceDate: z.string().optional(),
      dueDate: z.string().optional(),
      category: z.enum(CATEGORIES).optional(),
      status: z.enum(["processing", "completed", "failed", "pending"]).optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      const invoice = await updateInvoice(id, ctx.user.id, data);
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND", message: "請求書が見つかりません" });
      return invoice;
    }),

  // Delete invoice
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const invoice = await getInvoiceById(input.id, ctx.user.id);
      if (!invoice) throw new TRPCError({ code: "NOT_FOUND", message: "請求書が見つかりません" });
      await deleteInvoice(input.id, ctx.user.id);
      return { success: true };
    }),

  // Upload file and extract data with AI
  uploadAndAnalyze: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      mimeType: z.string(),
      fileBase64: z.string(), // base64 encoded file
    }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;

      // Decode base64 and upload to S3
      const buffer = Buffer.from(input.fileBase64, "base64");
      const fileKey = `invoices/${userId}/${Date.now()}-${input.fileName}`;
      const { url: fileUrl } = await storagePut(fileKey, buffer, input.mimeType);

      // Create invoice record with processing status
      const invoice = await createInvoice({
        userId,
        fileName: input.fileName,
        mimeType: input.mimeType,
        fileUrl,
        fileKey,
        status: "processing",
      });

      if (!invoice) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "請求書の作成に失敗しました" });

      // AI extraction (async, update after)
      try {
        const isImage = input.mimeType.startsWith("image/");
        const isPdf = input.mimeType === "application/pdf";

        let aiResult: any;

        if (isImage) {
          // Use vision for images
          aiResult = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `あなたは日本の飲食店向け請求書読み取りAIです。
請求書の画像から以下の情報をJSON形式で抽出してください。
抽出できない項目はnullにしてください。
金額は数値のみ（カンマなし、円記号なし）で返してください。

{
  "invoiceNumber": "請求書番号",
  "vendorName": "仕入先名",
  "amount": "税抜金額（数値）",
  "taxAmount": "消費税額（数値）",
  "totalAmount": "税込合計金額（数値）",
  "invoiceDate": "請求日（YYYY-MM-DD形式）",
  "dueDate": "支払期限（YYYY-MM-DD形式）",
  "category": "勘定科目（食材仕入/飲料仕入/消耗品費/水道光熱費/通信費/広告宣伝費/修繕費/その他のいずれか）"
}`,
              },
              {
                role: "user",
                content: [
                  {
                    type: "image_url",
                    image_url: { url: fileUrl, detail: "high" },
                  },
                ],
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "invoice_data",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    invoiceNumber: { type: ["string", "null"] },
                    vendorName: { type: ["string", "null"] },
                    amount: { type: ["string", "null"] },
                    taxAmount: { type: ["string", "null"] },
                    totalAmount: { type: ["string", "null"] },
                    invoiceDate: { type: ["string", "null"] },
                    dueDate: { type: ["string", "null"] },
                    category: { type: ["string", "null"] },
                  },
                  required: ["invoiceNumber", "vendorName", "amount", "taxAmount", "totalAmount", "invoiceDate", "dueDate", "category"],
                  additionalProperties: false,
                },
              },
            } as any,
          });
        } else {
          // For PDFs or other files, use text description
          aiResult = await invokeLLM({
            messages: [
              {
                role: "system",
                content: `あなたは日本の飲食店向け請求書読み取りAIです。
アップロードされたファイル（${input.fileName}）は請求書です。
以下の情報をJSON形式で返してください（情報が不明な場合はnullを使用）：
{
  "invoiceNumber": null,
  "vendorName": null,
  "amount": null,
  "taxAmount": null,
  "totalAmount": null,
  "invoiceDate": null,
  "dueDate": null,
  "category": "その他"
}`,
              },
              {
                role: "user",
                content: `ファイル名: ${input.fileName}\nファイル形式: ${input.mimeType}\n\n請求書データを抽出してください。`,
              },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "invoice_data",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    invoiceNumber: { type: ["string", "null"] },
                    vendorName: { type: ["string", "null"] },
                    amount: { type: ["string", "null"] },
                    taxAmount: { type: ["string", "null"] },
                    totalAmount: { type: ["string", "null"] },
                    invoiceDate: { type: ["string", "null"] },
                    dueDate: { type: ["string", "null"] },
                    category: { type: ["string", "null"] },
                  },
                  required: ["invoiceNumber", "vendorName", "amount", "taxAmount", "totalAmount", "invoiceDate", "dueDate", "category"],
                  additionalProperties: false,
                },
              },
            } as any,
          });
        }

        const content = aiResult?.choices?.[0]?.message?.content;
        const extracted = typeof content === "string" ? JSON.parse(content) : content;

        // Validate category
        const validCategory = CATEGORIES.includes(extracted.category) ? extracted.category : "その他";

        // Update invoice with extracted data
        const updated = await updateInvoice(invoice.id, userId, {
          invoiceNumber: extracted.invoiceNumber ?? undefined,
          vendorName: extracted.vendorName ?? undefined,
          amount: extracted.amount ? String(extracted.amount) : undefined,
          taxAmount: extracted.taxAmount ? String(extracted.taxAmount) : undefined,
          totalAmount: extracted.totalAmount ? String(extracted.totalAmount) : undefined,
          invoiceDate: extracted.invoiceDate ?? undefined,
          dueDate: extracted.dueDate ?? undefined,
          category: validCategory,
          status: "completed",
          aiExtractedData: extracted,
        });

        return updated;
      } catch (err) {
        console.error("[AI Invoice Extraction] Error:", err);
        // Mark as failed but keep the file
        await updateInvoice(invoice.id, userId, { status: "failed" });
        return getInvoiceById(invoice.id, userId);
      }
    }),
});
