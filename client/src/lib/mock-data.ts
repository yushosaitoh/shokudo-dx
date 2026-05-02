/**
 * 食堂DX - Mock Data
 * Supabase/Stripe連携前のデモ用データ
 */

import type { Invoice, DashboardStats, BillingInvoice, Profile } from './types';

export const mockProfile: Profile = {
  id: 'user-001',
  shop_name: '和食ダイニング さくら',
  plan: 'standard',
  stripe_customer_id: 'cus_mock_001',
  subscription_status: 'active',
  trial_ends_at: null,
  created_at: '2024-04-01T00:00:00Z',
  updated_at: '2025-04-01T00:00:00Z',
  phone: '03-1234-5678',
  address: '東京都渋谷区神南1-2-3',
  invoice_retention_months: 84,
};

export const mockInvoices: Invoice[] = [
  {
    id: 'inv-001',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-001.pdf',
    file_name: '食材サプライ_2025-04-30.pdf',
    status: 'completed',
    ai_extracted_data: {
      amount: 45600,
      amount_excl_tax: 41455,
      tax_amount: 4145,
      date: '2025-04-30',
      due_date: '2025-05-31',
      vendor_name: '株式会社 食材サプライ',
      invoice_number: 'INV-2025-000123',
      category: '仕入高',
      confidence: 0.97,
      items: [
        { description: '国産牛ロース 1kg×5', quantity: 5, unit_price: 5200, amount: 26000 },
        { description: '有機野菜セット', quantity: 3, unit_price: 2800, amount: 8400 },
        { description: '調味料セット', quantity: 1, unit_price: 7055, amount: 7055 },
      ],
    },
    created_at: '2025-04-30T10:30:00Z',
  },
  {
    id: 'inv-002',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-002.pdf',
    file_name: '酒屋本店_2025-04-29.pdf',
    status: 'processing',
    ai_extracted_data: null,
    created_at: '2025-04-29T14:20:00Z',
  },
  {
    id: 'inv-003',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-003.pdf',
    file_name: '電気ガス株式会社_2025-04-28.pdf',
    status: 'failed',
    ai_extracted_data: null,
    created_at: '2025-04-28T09:15:00Z',
  },
  {
    id: 'inv-004',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-004.pdf',
    file_name: 'まるっと通信_2025-04-27.pdf',
    status: 'completed',
    ai_extracted_data: {
      amount: 5500,
      amount_excl_tax: 5000,
      tax_amount: 500,
      date: '2025-04-27',
      due_date: '2025-05-27',
      vendor_name: '株式会社 まるっと通信',
      invoice_number: 'INV-2025-000120',
      category: '通信費',
      confidence: 0.99,
    },
    created_at: '2025-04-27T16:00:00Z',
  },
  {
    id: 'inv-005',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-005.pdf',
    file_name: '消耗品ストア_2025-04-26.pdf',
    status: 'completed',
    ai_extracted_data: {
      amount: 9890,
      amount_excl_tax: 8991,
      tax_amount: 899,
      date: '2025-04-26',
      vendor_name: '株式会社 消耗品ストア',
      invoice_number: 'INV-2025-000119',
      category: '消耗品費',
      confidence: 0.95,
    },
    created_at: '2025-04-26T11:45:00Z',
  },
  {
    id: 'inv-006',
    user_id: 'user-001',
    file_url: 'https://example.com/invoices/inv-006.pdf',
    file_name: '業務用厨房機器_2025-04-25.pdf',
    status: 'completed',
    ai_extracted_data: {
      amount: 132000,
      amount_excl_tax: 120000,
      tax_amount: 12000,
      date: '2025-04-25',
      vendor_name: '業務用厨房機器株式会社',
      invoice_number: 'INV-2025-000118',
      category: '備品費',
      confidence: 0.92,
    },
    created_at: '2025-04-25T09:00:00Z',
  },
];

export const mockDashboardStats: DashboardStats = {
  total_invoices: 1248,
  completed_invoices: 1035,
  processing_invoices: 152,
  failed_invoices: 61,
  total_amount: 3245890,
  time_saved_hours: 124.5,
  monthly_data: [
    { month: '11月', completed: 82, processing: 12, failed: 6, amount: 245000 },
    { month: '12月', completed: 95, processing: 15, failed: 8, amount: 312000 },
    { month: '1月', completed: 78, processing: 10, failed: 5, amount: 198000 },
    { month: '2月', completed: 88, processing: 14, failed: 7, amount: 267000 },
    { month: '3月', completed: 112, processing: 18, failed: 9, amount: 345000 },
    { month: '4月', completed: 98, processing: 16, failed: 6, amount: 289000 },
  ],
};

export const mockBillingInvoices: BillingInvoice[] = [
  {
    id: 'bi-001',
    amount: 5980,
    currency: 'jpy',
    status: 'paid',
    created_at: '2025-04-01T00:00:00Z',
    period_start: '2025-04-01',
    period_end: '2025-04-30',
  },
  {
    id: 'bi-002',
    amount: 5980,
    currency: 'jpy',
    status: 'paid',
    created_at: '2025-03-01T00:00:00Z',
    period_start: '2025-03-01',
    period_end: '2025-03-31',
  },
  {
    id: 'bi-003',
    amount: 5980,
    currency: 'jpy',
    status: 'paid',
    created_at: '2025-02-01T00:00:00Z',
    period_start: '2025-02-01',
    period_end: '2025-02-28',
  },
];
