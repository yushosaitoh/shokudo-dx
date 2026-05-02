/**
 * 食堂DX - プラン選択ページ
 * Design: Corporate Brutalism × Japanese Precision
 * ユーザーがプランを選択し、支払い方法を選んで決済フローに進むページ
 */

import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowRight, HelpCircle } from 'lucide-react';
import { PLANS } from '@/lib/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type BillingCycle = 'monthly' | 'yearly';

export default function Plans() {
  const [, setLocation] = useLocation();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleProceedToPayment = (planId: string) => {
    const plan = PLANS.find(p => p.id === planId);
    if (!plan) return;
    
    const amount = billingCycle === 'monthly'
      ? plan.price_monthly + plan.initial_fee_discount
      : (plan.price_yearly || plan.price_monthly * 12) + plan.initial_fee_discount;
    
    setLocation(`/dashboard/checkout?plan=${planId}&cycle=${billingCycle}&amount=${amount}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* ヘッダー */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Badge className="bg-orange-500 text-white">5月限定キャンペーン</Badge>
            <span className="text-sm font-semibold text-orange-600">初期費用50%OFF</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            月末の残業を、今月からゼロに
          </h1>
          <p className="text-lg text-slate-600 mb-2">
            時給―1,500円 × 10時間 = <strong className="text-slate-900">月―1万5,000円の時間節約</strong>。月額はその「投資」です。
          </p>
          <p className="text-sm text-slate-500 mb-8">導入店平均：経理作業 10時間 → 6分/月</p>

          {/* 請求周期切り替え */}
          <div className="flex justify-center gap-4 mb-12">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
              }`}
            >
              月払い
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all relative ${
                billingCycle === 'yearly'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
              }`}
            >
              年払い
              <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs">
                20% OFF
              </Badge>
            </button>
          </div>
        </div>

        {/* プランカード */}
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 max-w-6xl">
          {PLANS.map((plan) => {
            const monthlyPrice = plan.price_monthly;
            const yearlyPrice = plan.price_yearly || plan.price_monthly * 12;
            const displayPrice = billingCycle === 'monthly' ? monthlyPrice : yearlyPrice;
            const isSelected = selectedPlan === plan.id;
            const isStandard = plan.id === 'standard';

            return (
              <Card
                className={`relative overflow-hidden transition-all ${
                  isSelected
                    ? 'ring-2 ring-blue-600 shadow-xl'
                    : 'hover:shadow-lg'
                } ${isStandard ? 'lg:scale-105 lg:shadow-xl border-2 border-blue-600' : ''}`}
              >
                {/* バッジ */}
                {isStandard && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-1 text-sm font-bold rounded-bl-lg">
                    ⭐ おすすめ
                  </div>
                )}
                {plan.initial_fee > 0 && (
                  <div className="absolute top-12 right-0 bg-orange-500 text-white px-3 py-1 text-xs font-bold rounded-bl-lg">
                    初期費用50%OFF
                  </div>
                )}

                <div className="p-6">
                  {/* プラン名 */}
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-slate-600 mb-6">
                    {plan.description}
                  </p>

                  {/* 価格セクション */}
                  <div className="mb-6 pb-6 border-b border-slate-200">
                    {/* 初期費用 */}
                    {plan.initial_fee > 0 && (
                      <div className="mb-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-slate-600">初期費用</span>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <HelpCircle className="w-4 h-4 text-slate-400 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-sm">
                                  初期設定・操作研修などの費用
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold text-slate-900">
                            ¥{plan.initial_fee_discount.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-500 line-through">
                            ¥{plan.initial_fee.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 月額/年額 */}
                    <div>
                      <span className="text-xs text-slate-600">
                        {billingCycle === 'monthly' ? '月額' : '年額'}
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-bold text-blue-600">
                          ¥{displayPrice.toLocaleString()}
                        </span>
                        <span className="text-slate-600">
                          /{billingCycle === 'monthly' ? '月' : '年'}
                        </span>
                      </div>
                      {billingCycle === 'yearly' && yearlyPrice > 0 && (
                        <p className="text-xs text-green-600 mt-2">
                          月額 ¥{Math.floor(yearlyPrice / 12).toLocaleString()} 相当
                        </p>
                      )}
                      {/* ROI 価値提案 */}
                      {plan.id === 'standard' && billingCycle === 'monthly' && (
                        <div className="mt-3 bg-blue-50 rounded-lg p-3 text-xs">
                          <p className="font-bold text-blue-700 mb-1">月額¥29,800 = 経理バイト2時間分のコスト</p>
                          <p className="text-slate-600">時給1,500円×10時間=<strong className="text-slate-800">¥15,000の時間節約</strong> + 税務リスク回避 = 月額¥29,800は「投資」です。</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* サポート */}
                  <div className="mb-6 pb-6 border-b border-slate-200">
                    <p className="text-xs text-slate-600 mb-1">サポート</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {plan.support}
                    </p>
                    {plan.setup_included && (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ {plan.setup_description}
                      </p>
                    )}
                  </div>

                  {/* 機能リスト */}
                  <div className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex gap-3">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* 制限情報 */}
                  <div className="bg-slate-50 rounded-lg p-4 mb-6 text-xs text-slate-600 space-y-2">
                    <div>
                      📄 月間処理枚数：
                      <span className="font-semibold text-slate-900">
                        {plan.limits.invoices_per_month === -1
                          ? '無制限'
                          : `${plan.limits.invoices_per_month}枚`}
                      </span>
                    </div>
                    <div>
                      👥 ユーザー数：
                      <span className="font-semibold text-slate-900">
                        {plan.limits.users === -1
                          ? '無制限'
                          : `${plan.limits.users}人`}
                      </span>
                    </div>
                    <div>
                      💾 ストレージ：
                      <span className="font-semibold text-slate-900">
                        {plan.limits.storage_gb}GB
                      </span>
                    </div>
                    <div>
                      💬 サポート対応：
                      <span className="font-semibold text-slate-900">
                        {plan.id === 'light' ? 'メール（72h以内）' : plan.id === 'standard' ? 'メール（24h以内）' : '優先チャット（24h）'}
                      </span>
                    </div>
                  </div>

                  {/* ボタン */}
                  <Button
                    onClick={() => handleProceedToPayment(plan.id)}
                    className={`w-full ${
                      isStandard
                        ? 'bg-blue-600 hover:bg-blue-700'
                        : 'bg-slate-300 hover:bg-slate-400'
                    } text-white font-bold`}
                  >
                    7日間無料で試す
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <p className="text-xs text-center text-slate-500 mt-2">カード登録のみ（7日後に初回請求）</p>
                </div>
              </Card>
            );
          })}
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">
            よくある質問
          </h2>
          <div className="space-y-4">
            {[
              {
                q: 'プランは後から変更できますか？',
                a: 'はい、いつでも変更可能です。アップグレード・ダウングレードともに対応しています。',
              },
              {
                q: '初期費用は何に使われますか？',
                a: '初期設定・操作研修・データ移行などのサポート費用です。詳細はお問い合わせください。',
              },
              {
                q: 'キャンセルはできますか？',
                a: 'はい、いつでもキャンセル可能です。月額プランは翌月から適用されます。',
              },
              {
                q: '複数店舗で使用できますか？',
                a: 'ライト・スタンダードは1店舗、プレミアムは最大5店舗対応しています。',
              },
            ].map((item, idx) => (
              <Card key={idx} className="p-6">
                <h3 className="font-bold text-slate-900 mb-2">{item.q}</h3>
                <p className="text-slate-600 text-sm">{item.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
