/**
 * 食堂DX - 支払い方法選択ページ
 * Design: Corporate Brutalism × Japanese Precision
 * ユーザーが支払い方法（クレジットカード or 銀行振込）を選択するページ
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CreditCard, Landmark, ArrowLeft, Loader2 } from 'lucide-react';
import { PLANS } from '@/lib/types';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

type PaymentMethod = 'credit_card' | 'bank_transfer' | null;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const [searchParams] = useLocation();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(null);
  const [plan, setPlan] = useState<string | null>(null);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    // URL パラメータから plan と cycle を取得
    const url = new URL(window.location.href);
    const planParam = url.searchParams.get('plan');
    const cycleParam = url.searchParams.get('cycle');
    
    if (planParam) setPlan(planParam);
    if (cycleParam) setCycle(cycleParam as 'monthly' | 'yearly');
  }, []);

  const selectedPlanData = plan ? PLANS.find(p => p.id === plan) : null;
  const monthlyPrice = selectedPlanData
    ? cycle === 'monthly'
      ? selectedPlanData.price_monthly
      : (selectedPlanData.price_yearly || selectedPlanData.price_monthly * 12)
    : 0;
  const initialFee = selectedPlanData ? (selectedPlanData.initial_fee_discount || selectedPlanData.initial_fee) : 0;
  const totalPrice = monthlyPrice + initialFee;

  // サインアップ時のトライアル残り日数を取得
  const { data: subscription } = trpc.subscriptions.get.useQuery();
  const trialDaysRemaining = subscription?.currentPeriodEnd
    ? Math.max(0, Math.ceil((subscription.currentPeriodEnd - Date.now()) / (1000 * 60 * 60 * 24)))
    : 7;

  const createCheckoutSession = trpc.stripe.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        // Redirect to Stripe hosted checkout page
        window.location.href = data.url;
      } else {
        toast.error('決済ページの取得に失敗しました');
      }
    },
    onError: (error) => {
      console.error('[Checkout] Error:', error);
      toast.error('決済処理中にエラーが発生しました。もう一度お試しください。');
    },
  });

  const handleProceedToPayment = () => {
    if (!selectedMethod || !plan) return;
    
    if (selectedMethod === 'credit_card') {
      // Call tRPC to create Stripe Checkout Session, then redirect
      // サインアップ時のトライアル残り日数を引き継ぎ
      createCheckoutSession.mutate({
        plan: plan as 'light' | 'standard' | 'premium',
        cycle,
        amount: monthlyPrice,
        initialFee,
        trialDaysRemaining,
        origin: window.location.origin,
      });
    } else {
      setLocation(`/dashboard/payment/bank-transfer?plan=${plan}&cycle=${cycle}&amount=${totalPrice}&initial_fee=${initialFee}`);
    }
  };

  const isLoading = createCheckoutSession.isPending;

  const handleBack = () => {
    setLocation('/dashboard/plans');
  };

  if (!selectedPlanData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 py-12 px-4 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">プランが選択されていません</h2>
          <p className="text-slate-600 mb-6">プラン選択ページに戻ってください</p>
          <Button onClick={handleBack} className="w-full">
            プラン選択に戻る
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="mb-8">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            プラン選択に戻る
          </button>
          <h1 className="text-3xl font-bold text-slate-900">支払い方法を選択</h1>
          <p className="text-slate-600 mt-2">
            {selectedPlanData.name} プラン - ¥{monthlyPrice.toLocaleString()}/{cycle === 'monthly' ? '月' : '年'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 支払い方法選択 */}
          <div className="lg:col-span-2 space-y-6">
            {/* クレジットカード */}
            <Card
              className={`p-6 cursor-pointer transition-all ${
                selectedMethod === 'credit_card'
                  ? 'ring-2 ring-blue-600 shadow-lg'
                  : 'hover:shadow-lg'
              }`}
              onClick={() => setSelectedMethod('credit_card')}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    selectedMethod === 'credit_card'
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-slate-300'
                  }`}
                >
                  {selectedMethod === 'credit_card' && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      クレジットカード
                    </h3>
                  </div>
                  <p className="text-slate-600 text-sm mb-4">
                    Visa、Mastercard、American Express に対応。
                    <strong className="text-blue-700">今日はカード情報の登録のみ</strong>——初回請求はトライアル終了後です。
                  </p>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div>✓ 現在のトライアル残り{trialDaysRemaining}日を引き継ぎ</div>
                    <div>✓ トライアル終了後に自動課金開始</div>
                    <div>✓ 自動更新・領収書自動発行</div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 銀行振込 */}
            <Card
              className={`p-6 cursor-pointer transition-all ${
                selectedMethod === 'bank_transfer'
                  ? 'ring-2 ring-blue-600 shadow-lg'
                  : 'hover:shadow-lg'
              }`}
              onClick={() => setSelectedMethod('bank_transfer')}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    selectedMethod === 'bank_transfer'
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-slate-300'
                  }`}
                >
                  {selectedMethod === 'bank_transfer' && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Landmark className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      銀行振込
                    </h3>
                  </div>
                  <p className="text-slate-600 text-sm mb-4">
                    楽天銀行の専用口座にお振込みください
                  </p>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div>✓ 振込手数料は当社が負担</div>
                    <div>✓ 入金確認後に利用開始</div>
                    <div>✓ 領収書は自動発行</div>
                  </div>
                </div>
              </div>
            </Card>


          </div>

          {/* 注文サマリー */}
          <div>
            <Card className="p-6 sticky top-8">
              <h3 className="text-lg font-bold text-slate-900 mb-6">注文内容</h3>

              <div className="space-y-4 pb-6 border-b border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-600">{selectedPlanData.name}</span>
                  <span className="font-semibold text-slate-900">
                    ¥{monthlyPrice.toLocaleString()}
                  </span>
                </div>
                {initialFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">初期費用</span>
                    <span className="font-semibold text-slate-900">
                      ¥{initialFee.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-slate-600">
                  <span>請求周期</span>
                  <span>{cycle === 'monthly' ? '月払い' : '年払い'}</span>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="flex justify-between mb-6">
                  <span className="font-bold text-slate-900">合計</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ¥{totalPrice.toLocaleString()}
                  </span>
                </div>

                <Button
                  onClick={handleProceedToPayment}
                  disabled={!selectedMethod || isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      決済ページを準備中...
                    </>
                  ) : selectedMethod === 'credit_card'
                    ? 'クレジットカードで支払う'
                    : selectedMethod === 'bank_transfer'
                    ? '銀行振込で支払う'
                    : '支払い方法を選択してください'}
                </Button>

                <p className="text-xs text-slate-500 text-center mt-4">
                  トライアル残り{trialDaysRemaining}日を引き継ぎ・トライアル終了後に課金
                </p>
              </div>

              {/* 特典情報 */}
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                <div className="flex gap-2">
                  <Badge className="bg-green-100 text-green-800">特典</Badge>
                  <span className="text-sm text-slate-600">
                    初月は50%割引（年払いの場合）
                  </span>
                </div>
                <div className="flex gap-2">
                  <Badge className="bg-blue-100 text-blue-800">保証</Badge>
                  <span className="text-sm text-slate-600">
                    30日間の返金保証付き
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
