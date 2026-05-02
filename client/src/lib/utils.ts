import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 金額フォーマット（日本円）
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
  }).format(amount);
}

// 日付フォーマット
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

// 日時フォーマット
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

// ステータスラベル
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    completed: '処理完了',
    processing: '処理中',
    failed: 'エラー',
    paid: '支払済',
    open: '未払い',
    void: '無効',
    uncollectible: '回収不能',
  };
  return labels[status] ?? status;
}

// ステータスカラークラス
export function getStatusColorClass(status: string): string {
  const classes: Record<string, string> = {
    completed: 'status-badge-completed',
    processing: 'status-badge-processing',
    failed: 'status-badge-failed',
    paid: 'status-badge-completed',
    open: 'status-badge-processing',
  };
  return classes[status] ?? 'bg-gray-100 text-gray-600 border border-gray-200';
}

// プランラベル
export function getPlanLabel(plan: string): string {
  const labels: Record<string, string> = {
    free: 'フリー',
    light: 'ライト',
    standard: 'スタンダード',
    premium: 'プレミアム',
  };
  return labels[plan] ?? plan;
}

// パーセンテージ計算
export function calcPercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}
