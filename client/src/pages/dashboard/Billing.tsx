/**
 * 食堂DX - Billing Management Page
 * Design: Corporate Brutalism × Japanese Precision
 * 実tRPC APIベースの課金管理
 */

import { useState } from 'react';
import { useLocation } from 'wouter';
import {
  CreditCard,
  Check,
  Star,
  Download,
  FileText,
  Zap,
  Crown,
  ExternalLink,
  AlertCircle,
  Clock,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/lib/trpc';
import { PLANS } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const planIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  free: Zap,
  standard: Star,
  premium: Crown,
  enterprise: Crown,
};

const PLAN_COLORS: Record<string, string> = {
  light: 'text-gray-600',
  standard: 'text-[#1e3a8a]',
  premium: 'text-[#f97316]',
  enterprise: 'text-purple-600',
};
const PLAN_LABELS: Record<string, string> = {
  light: 'ライト',
  standard: 'スタンダード',
  premium: 'プレミアム',
  enterprise: 'エンタープライズ',
};

export default function Billing() {
  const [, setLocation] = useLocation();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [showPaymentMethod, setShowPaymentMethod] = useState(false);

  // Fetch real subscription data
  const { data: subscription, isLoading: subLoading } = trpc.subscriptions.get.useQuery();
  // Fetch real stats for usage
  const { data: statsData } = trpc.stats.overview.useQuery();

  const currentPlanId = subscription?.planId ?? 'light';
  const currentPlan = PLANS.find(p => p.id === currentPlanId) ?? PLANS[0];
  const PlanIcon = planIcons[currentPlanId] ?? Zap;
  const isInTrial = subscription?.status === 'trialing';
  const trialDaysRemaining = subscription?.currentPeriodEnd
    ? Math.max(0, Math.ceil((subscription.currentPeriodEnd - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  const handleSelectPlan = (planId: string) => {
    if (planId === currentPlanId && !isInTrial) {
      toast.info('既に契約中のプランです');
      return;
    }
    if (planId === 'light') {
      toast.info('ライトプランへのダウングレードはサポートにお問い合わせください');
      return;
    }
    setSelectedPlan(planId);
    setShowPaymentMethod(true);
  };

  const handlePaymentMethodSelect = (method: 'card' | 'bank') => {
    if (!selectedPlan) return;

    const plan = PLANS.find(p => p.id === selectedPlan);
    if (!plan) return;

    const amount = billingPeriod === 'monthly'
      ? plan.price_monthly
      : (plan.price_yearly ?? plan.price_monthly * 12);
    const initialFee = plan.initial_fee_discount || plan.initial_fee;

    if (method === 'card') {
      setLocation(`/dashboard/checkout?plan=${selectedPlan}&cycle=${billingPeriod}&amount=${amount}&initial_fee=${initialFee}`);
    } else {
      setLocation(`/dashboard/payment/bank-transfer-checkout?plan=${selectedPlan}&cycle=${billingPeriod}&amount=${amount}&initial_fee=${initialFee}`);
    }
  };

  if (subLoading) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a8a]" />
      </div>
    );
  }

  const monthlyCount = statsData?.totalCount ?? 0;
  const invoiceCount = statsData?.allTimeCounts?.total ?? 0;
  const monthlyLimit = subscription?.monthlyInvoiceLimit ?? (currentPlan.limits?.invoices_per_month === -1 ? 99999 : (currentPlan.limits?.invoices_per_month ?? 10));
  const usagePercent = monthlyLimit > 0 && monthlyLimit < 99999 ? Math.min((monthlyCount / monthlyLimit) * 100, 100) : 0;

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-gray-900">請求・プラン管理</h1>
        <p className="text-sm text-gray-500 mt-0.5">現在のプランと支払い情報を管理します</p>
      </div>

      {/* Trial Status Card */}
      {isInTrial && (
        <Card className="border-0 shadow-sm overflow-hidden bg-gradient-to-r from-blue-50 to-blue-100/50">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">無料トライアル期間中（残り{trialDaysRemaining}日）</h3>
                <p className="text-sm text-gray-600 mt-1">
                  トライアル終了前に有料プランへ移行すると、トライアル残り期間を引き継いでご利用いただけます。
                </p>
                {subscription?.currentPeriodEnd && (
                  <p className="text-xs text-gray-500 mt-1">
                    トライアル終了日：{new Date(subscription.currentPeriodEnd).toLocaleDateString('ja-JP')}
                  </p>
                )}
              </div>
              <Button
                size="sm"
                onClick={() => setLocation('/dashboard/plans')}
                className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold shrink-0"
              >
                プランを選択する
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Plan Card */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div
          className="h-1.5"
          style={{ background: 'linear-gradient(90deg, #1e3a8a, #f97316)' }}
        />
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#1e3a8a]/10 flex items-center justify-center">
                <PlanIcon className={cn('w-6 h-6', PLAN_COLORS[currentPlanId] ?? 'text-gray-600')} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-gray-900">
                    {PLAN_LABELS[currentPlanId] ?? currentPlanId}プラン
                  </h2>
                  <Badge className={cn(
                    'border-0 text-xs',
                    subscription?.status === 'active' ? 'bg-green-100 text-green-700' :
                    subscription?.status === 'trialing' ? 'bg-blue-100 text-blue-700' :
                    subscription?.status === 'past_due' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  )}>
                    {subscription?.status === 'active' ? '有効' :
                     subscription?.status === 'trialing' ? 'トライアル中' :
                     subscription?.status === 'past_due' ? '支払い遅延' :
                     subscription?.status ?? '有効'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500">
                  {currentPlan.price_monthly === 0
                    ? '無料'
                    : `${formatCurrency(currentPlan.price_monthly)}/月`}
                  {subscription?.currentPeriodEnd && (
                    <> · 次回更新: {new Date(subscription.currentPeriodEnd).toLocaleDateString('ja-JP')}</>
                  )}
                </p>
              </div>
            </div>
            {subscription?.stripeSubscriptionId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info('Stripe Customer Portalへの遷移は近日対応予定です')}
                className="text-sm font-semibold border-gray-200"
              >
                <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                支払い情報を更新
                <ExternalLink className="w-3 h-3 ml-1.5 text-gray-400" />
              </Button>
            )}
          </div>

          {currentPlanId !== 'light' && (
            <>
              <Separator className="my-5" />
              {/* Usage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">今月の処理枚数</span>
                    <span className="font-semibold text-gray-900">
                      {monthlyCount} / {monthlyLimit === 99999 ? '∞' : monthlyLimit}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        usagePercent > 80 ? 'bg-red-500' : usagePercent > 60 ? 'bg-amber-500' : 'bg-[#1e3a8a]'
                      )}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">累計処理枚数</span>
                    <span className="font-semibold text-gray-900">{invoiceCount}枚</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[#1e3a8a]" style={{ width: '100%' }} />
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Plan Selection or Payment Method */}
      {showPaymentMethod ? (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">支払い方法を選択</CardTitle>
            <CardDescription>
              {selectedPlan && (PLAN_LABELS[selectedPlan] ?? selectedPlan)}プランで申し込みます
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handlePaymentMethodSelect('card')}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#1e3a8a] hover:bg-blue-50 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-[#1e3a8a]" />
                  <div>
                    <div className="font-semibold text-gray-900">クレジットカード</div>
                    <div className="text-xs text-gray-500">Visa, Mastercard, AMEX</div>
                  </div>
                </div>
              </button>
              <button
                onClick={() => handlePaymentMethodSelect('bank')}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-[#1e3a8a] hover:bg-blue-50 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-[#1e3a8a]" />
                  <div>
                    <div className="font-semibold text-gray-900">銀行振込</div>
                    <div className="text-xs text-gray-500">仮想口座番号を発行</div>
                  </div>
                </div>
              </button>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowPaymentMethod(false)}
              className="w-full"
            >
              キャンセル
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">プランを選択</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                  billingPeriod === 'monthly'
                    ? 'bg-[#1e3a8a] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                月払い
              </button>
              <button
                onClick={() => setBillingPeriod('yearly')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                  billingPeriod === 'yearly'
                    ? 'bg-[#1e3a8a] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                年払い（20%OFF）
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PLANS.map((plan) => {
              const monthlyPrice = billingPeriod === 'monthly'
                ? plan.price_monthly
                : Math.round((plan.price_yearly ?? plan.price_monthly * 12) / 12);
              const isCurrentPlan = plan.id === currentPlanId;

              return (
                <Card
                  key={plan.id}
                  className={cn(
                    'border-0 shadow-sm overflow-hidden cursor-pointer transition-all hover:shadow-md',
                    isCurrentPlan && 'ring-2 ring-[#1e3a8a]'
                  )}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{plan.name}</h4>
                        {plan.badge && (
                          <Badge className="bg-[#f97316] text-white border-0 text-xs">
                            {plan.badge}
                          </Badge>
                        )}
                      </div>
                      <div className="text-2xl font-black text-gray-900">
                        ¥{monthlyPrice.toLocaleString()}
                        <span className="text-sm font-normal text-gray-500">/月</span>
                      </div>
                      {plan.initial_fee > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          初期費用: ¥{(plan.initial_fee_discount || plan.initial_fee).toLocaleString()}
                        </div>
                      )}
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      {plan.features.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      onClick={(e) => { e.stopPropagation(); handleSelectPlan(plan.id); }}
                      className={cn(
                        'w-full',
                        isCurrentPlan
                          ? 'bg-gray-200 text-gray-600 hover:bg-gray-200'
                          : 'bg-[#1e3a8a] text-white hover:bg-[#1e3a8a]/90'
                      )}
                    >
                      {isCurrentPlan ? '現在のプラン' : 'このプランで申し込む'}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Past Due Warning */}
      {subscription?.status === 'past_due' && (
        <Card className="border-0 shadow-sm bg-red-50">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-800">支払いが遅延しています</h4>
              <p className="text-sm text-red-700 mt-1">
                お支払いが確認できていません。サービスの継続利用のため、支払い情報を更新してください。
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
