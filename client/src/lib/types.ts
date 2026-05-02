/**
 * 食堂DX - TypeScript型定義
 * Design: Corporate Brutalism × Japanese Precision
 * Supabase Database Schema Types
 */

// ユーザープロフィール（店舗情報）
export type Profile = {
  id: string; // Supabase auth user id
  shop_name: string;
  plan: 'light' | 'standard' | 'premium';
  stripe_customer_id: string | null;
  subscription_status: 'trialing' | 'active' | 'past_due' | 'canceled';
  trial_ends_at: string | null; // ISO 8601 format
  created_at: string;
  updated_at: string;
  // 追加フィールド
  phone?: string;
  address?: string;
  invoice_retention_months?: number; // 請求書保存期間（月）
};

// 請求書
export type Invoice = {
  id: string;
  user_id: string;
  file_url: string;
  file_name?: string;
  status: 'processing' | 'completed' | 'failed';
  ai_extracted_data: AiExtractedData | null;
  created_at: string;
  updated_at?: string;
};

// AI抽出データ
export type AiExtractedData = {
  amount?: number;           // 金額（税込）
  amount_excl_tax?: number;  // 金額（税抜）
  tax_amount?: number;       // 消費税額
  date?: string;             // 請求日
  due_date?: string;         // 支払期限
  vendor_name?: string;      // 仕入先名
  vendor_address?: string;   // 仕入先住所
  invoice_number?: string;   // 請求書番号
  items?: InvoiceItem[];     // 明細
  category?: string;         // 勘定科目カテゴリ
  confidence?: number;       // AI信頼度 (0-1)
};

// 請求書明細
export type InvoiceItem = {
  description: string;
  quantity?: number;
  unit_price?: number;
  amount: number;
};

// サブスクリプションプラン
export type Plan = {
  id: 'light' | 'standard' | 'premium';
  name: string;
  price_monthly: number;
  price_yearly?: number;
  initial_fee: number;
  initial_fee_discount: number;
  description: string;
  features: string[];
  support: string;
  setup_included: boolean;
  setup_description?: string;
  badge?: string;
  limits: {
    invoices_per_month: number;
    storage_gb: number;
    users: number;
  };
  stripe_price_id?: string;
};

// 請求書（Stripe Invoice）
export type BillingInvoice = {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  created_at: string;
  description?: string;
  date?: string;
  invoice_pdf?: string;
  period_start?: string;
  period_end?: string;
};

// ダッシュボード統計
export type DashboardStats = {
  total_invoices: number;
  completed_invoices: number;
  processing_invoices: number;
  failed_invoices: number;
  total_amount: number;
  time_saved_hours: number;
  monthly_data: MonthlyData[];
};

// 月次データ
export type MonthlyData = {
  month: string;
  completed: number;
  processing: number;
  failed: number;
  amount: number;
};

// ナビゲーションアイテム
export type NavItem = {
  label: string;
  href: string;
  icon?: string;
  badge?: string | number;
};

// 認証状態
export type AuthState = {
  user: {
    id: string;
    email: string;
  } | null;
  profile: Profile | null;
  loading: boolean;
};

// フォームの状態
export type FormState = {
  loading: boolean;
  error: string | null;
  success: boolean;
};

// Supabase Profile型（拡張）
export type SupabaseProfile = Profile & {
  stripe_subscription_id: string | null;
  subscription_status: 'pending' | 'active' | 'past_due' | 'canceled';
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
};

// Supabase Subscription型
export type SupabaseSubscription = {
  id: string;
  user_id: string;
  plan_tier: 'light' | 'standard' | 'premium';
  stripe_subscription_id: string | null;
  stripe_payment_intent_id: string | null;
  status: 'pending' | 'active' | 'past_due' | 'canceled';
  amount_cents: number;
  currency: string;
  billing_method: 'credit_card' | 'bank_transfer' | null;
  bank_account_number: string | null;
  bank_transfer_due_date: string | null;
  created_at: string;
  updated_at: string;
};

// Stripe Payment Intent型
export type StripePaymentIntent = {
  id: string;
  client_secret: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'requires_capture' | 'canceled' | 'succeeded';
  customer: string | null;
  payment_method: string | null;
  description: string | null;
};

// 仮想口座情報型
export type VirtualBankAccount = {
  bank_name: string;
  branch_name: string;
  account_type: 'savings' | 'checking';
  account_number: string;
  account_holder_name: string;
  amount_jpy: number;
  due_date: string;
};

// プラン定数
export const PLANS: Plan[] = [
  {
    id: 'light',
    name: 'ライト',
    price_monthly: 9800,
    price_yearly: 98000,
    initial_fee: 30000,
    initial_fee_discount: 15000,
    description: '小規模飲食店向け',
    features: [
      'AI自動読み取り・仕分け',
      'CSVエクスポート',
      'メールサポート（72h以内対応）',
      '月30枚まで請求書処理',
    ],
    support: 'メールサポート（72h以内）',
    setup_included: true,
    setup_description: '初期設定サポート付き',
    limits: {
      invoices_per_month: 30,
      storage_gb: 2,
      users: 2,
    },
  },
  {
    id: 'standard',
    name: 'スタンダード',
    price_monthly: 29800,
    price_yearly: 298000,
    initial_fee: 50000,
    initial_fee_discount: 25000,
    description: '成長中の飲食店向け',
    features: [
      'AI自動読み取り・仕分け',
      'CSVエクスポート',
      '勘定科目の自動分類',
      'メールサポート（24h以内対応）',
      '月100枚まで請求書処理',
    ],
    support: 'メールサポート（24h以内）',
    setup_included: true,
    setup_description: '初期設定＋操作研修（1時間）付き',
    badge: 'おすすめ',
    limits: {
      invoices_per_month: 100,
      storage_gb: 10,
      users: 1
    },
  },
  {
    id: 'premium',
    name: 'プレミアム',
    price_monthly: 49800,
    price_yearly: 498000,
    initial_fee: 100000,
    initial_fee_discount: 50000,
    description: '大規模飲食店向け',
    features: [
      'AI自動読み取り・仕分け',
      'CSVエクスポート',
      '勘定科目の自動分類',
      '月次レポート自動生成',
      '複数店舗対応（最大5店舗）',
      '会計ソフト連携（弥生・freee・MF）',
      '優先チャットサポート（24h）',
      '無制限の請求書処理',
    ],
    support: '優先チャットサポート（24h）',
    setup_included: true,
    setup_description: '初期設定＋操作研修（2時間）',
    limits: {
      invoices_per_month: -1,
      storage_gb: 100,
      users: 5,
    },
  },
];
