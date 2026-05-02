/**
 * 食堂DX - Bank Transfer Checkout Page
 * Design: Corporate Brutalism × Japanese Precision
 * Stripe仮想口座による銀行振込決済
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import {
  Copy,
  Check,
  AlertCircle,
  Clock,
  FileText,
  Download,
  ChevronLeft,
  Building2,
  DollarSign,
  Calendar,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAuth, getTrialDaysRemaining } from '@/contexts/AuthContext';
import { PLANS } from '@/lib/types';
import { formatCurrency, getPlanLabel } from '@/lib/utils';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

interface VirtualAccountInfo {
  bankName: string;
  branchCode: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  dueDate: Date;
}

export default function BankTransferCheckout() {
  const { profile, updateProfile } = useAuth();
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [virtualAccountInfo, setVirtualAccountInfo] = useState<VirtualAccountInfo | null>(null);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);

  // URLパラメータから情報を取得
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const planId = params.get('plan') || 'standard';
  const cycle = params.get('cycle') || 'monthly';
  const amount = parseInt(params.get('amount') || '29800');
  const initialFee = parseInt(params.get('initial_fee') || '50000');

  const plan = PLANS.find(p => p.id === planId);
  const totalAmount = amount + initialFee;

  // tRPC mutation を使用して仮想口座を作成
  const createVirtualAccount = trpc.stripe.createVirtualBankAccount.useMutation();
  const confirmBankTransfer = trpc.stripe.confirmBankTransfer.useMutation();

  // コンポーネントマウント時に仮想口座を作成
  useEffect(() => {
    const initializePayment = async () => {
      try {
        setIsLoading(true);
        const result = await createVirtualAccount.mutateAsync({
          plan: planId as 'light' | 'standard' | 'premium',
          cycle: cycle as 'monthly' | 'yearly',
          amount,
          initialFee,
        });
        setVirtualAccountInfo({
          bankName: result.bankName,
          branchCode: '101',
          accountType: '普通預金',
          accountNumber: result.accountNumber,
          accountHolder: result.accountHolder,
          dueDate: new Date(result.dueDate),
        });
        setPaymentIntentId(result.paymentIntentId);
      } catch (error) {
        console.error('Failed to create virtual account:', error);
        toast.error('仮想口座の作成に失敗しました');
        setLocation('/dashboard/checkout');
      } finally {
        setIsLoading(false);
      }
    };

    initializePayment();
  }, [planId, cycle, amount, initialFee]);

  const handleCopyAccountNumber = () => {
    if (virtualAccountInfo) {
      navigator.clipboard.writeText(virtualAccountInfo.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('口座番号をコピーしました');
    }
  };

  const handlePaymentCompleted = async () => {
    if (!paymentIntentId) {
      toast.error('支払い情報が見つかりません');
      return;
    }

    try {
      const result = await confirmBankTransfer.mutateAsync({
        paymentIntentId,
      });
      
      // Only update subscription status if payment is confirmed (succeeded)
      if (result.status === 'success') {
        setPaymentCompleted(true);
        await updateProfile({
          plan: planId as any,
          subscription_status: 'active',
          trial_ends_at: null,
        });
        toast.success('お支払い確認ありがとうございます。サービスの利用を開始できます。');
        setTimeout(() => {
          setLocation('/dashboard');
        }, 2000);
      } else if (result.status === 'pending') {
        // Payment is pending - show waiting message
        toast.info(result.message || '振込の確認をお待ちしています。入金確認後、自動的に利用が開始されます。');
        setTimeout(() => {
          setLocation('/dashboard/billing');
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to confirm bank transfer:', error);
      toast.error('支払い確認に失敗しました');
    }
  };

  const handleDownloadInvoice = () => {
    toast.info('請求書PDFのダウンロードはStripe API連携後に利用可能です');
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6 max-w-2xl">
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <h2 className="text-lg font-semibold text-gray-900">支払い情報を準備中...</h2>
        </div>
      </div>
    );
  }

  if (!plan || !virtualAccountInfo) {
    return (
      <div className="p-4 lg:p-6 max-w-2xl">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900">プランが見つかりません</h2>
          <Button
            onClick={() => setLocation('/dashboard/billing')}
            className="mt-4"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            戻る
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          onClick={() => setLocation('/dashboard/billing')}
          className="mb-4"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          戻る
        </Button>
        <h1 className="text-xl font-black text-gray-900">銀行振込でお支払い</h1>
        <p className="text-sm text-gray-500 mt-0.5">{plan.name}プランの決済手続きを進めます</p>
      </div>

      {/* Payment Completed Alert */}
      {paymentCompleted && (
        <Card className="border-0 shadow-sm bg-green-50">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start gap-4">
              <Check className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-900">お支払いが確認されました</h3>
                <p className="text-sm text-green-700 mt-1">
                  ご利用ありがとうございます。サービスの利用を開始できます。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Order Summary */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">ご注文内容</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">{plan.name}プラン（{cycle === 'monthly' ? '月払い' : '年払い'}）</span>
              <span className="font-semibold text-gray-900">{formatCurrency(amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">初期費用</span>
              <span className="font-semibold text-gray-900">{formatCurrency(initialFee)}</span>
            </div>
          </div>

          <Separator />

          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-900">お支払い合計</span>
            <div className="text-right">
              <div className="text-2xl font-black text-[#1e3a8a]">
                ¥{totalAmount.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1">税込</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Virtual Account Info */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#1e3a8a] to-[#f97316]" />
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#1e3a8a]" />
            振込先情報
          </CardTitle>
          <CardDescription>
            以下の口座にお振込みください
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">銀行名</div>
                <div className="font-semibold text-gray-900">{virtualAccountInfo.bankName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">支店コード</div>
                <div className="font-semibold text-gray-900">{virtualAccountInfo.branchCode}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">口座種別</div>
                <div className="font-semibold text-gray-900">{virtualAccountInfo.accountType}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">口座番号</div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-gray-900 text-lg">
                    {virtualAccountInfo.accountNumber}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCopyAccountNumber}
                    className="h-7 w-7 p-0"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <div className="text-xs text-gray-500 mb-1">口座名義</div>
              <div className="font-semibold text-gray-900">{virtualAccountInfo.accountHolder}</div>
            </div>

            <Separator />

            <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <strong>重要：</strong> 振込人名義に「ご登録のメールアドレス」を入力してください。
              </div>
            </div>
          </div>

          {/* Payment Amount & Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-[#f97316]" />
                  <div>
                    <div className="text-xs text-gray-600">お支払い金額</div>
                    <div className="text-lg font-black text-[#f97316]">
                      ¥{totalAmount.toLocaleString()}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[#1e3a8a]" />
                  <div>
                    <div className="text-xs text-gray-600">お支払い期限</div>
                    <div className="text-lg font-black text-[#1e3a8a]">
                      {virtualAccountInfo.dueDate.toLocaleDateString('ja-JP', {
                        month: 'numeric',
                        day: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Payment Steps */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">お支払い手順</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                step: 1,
                title: 'ネットバンキングまたはATMでお振込み',
                description: '上記の口座情報を使用してお振込みください。',
              },
              {
                step: 2,
                title: '振込人名義にメールアドレスを入力',
                description: 'ご登録のメールアドレスを振込人名義に入力してください。',
              },
              {
                step: 3,
                title: 'お振込み完了',
                description: '振込完了後、自動でサービスが有効化されます。',
              },
              {
                step: 4,
                title: 'ダッシュボードで利用開始',
                description: 'サービスの利用を開始できます。',
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center font-semibold text-sm">
                    {item.step}
                  </div>
                  {item.step < 4 && <div className="w-0.5 h-12 bg-gray-200 mt-2" />}
                </div>
                <div className="pb-4">
                  <h4 className="font-semibold text-gray-900">{item.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">よくある質問</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">振込手数料は誰が負担しますか？</h4>
            <p className="text-sm text-gray-600 mt-1">
              振込手数料はお客様のご負担となります。予めご了承ください。
            </p>
          </div>
          <Separator />
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">振込後、いつからサービスが利用できますか？</h4>
            <p className="text-sm text-gray-600 mt-1">
              振込確認後、自動でサービスが有効化されます。通常、振込から1～2時間以内に有効化されます。
            </p>
          </div>
          <Separator />
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">請求書は発行されますか？</h4>
            <p className="text-sm text-gray-600 mt-1">
              はい、請求書をダウンロードできます。下のボタンからダウンロードしてください。
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          onClick={handleDownloadInvoice}
          variant="outline"
          className="w-full"
        >
          <FileText className="w-4 h-4 mr-2" />
          請求書をダウンロード
        </Button>

        {!paymentCompleted && (
          <Button
            onClick={handlePaymentCompleted}
            disabled={confirmBankTransfer.isPending}
            className="w-full bg-[#1e3a8a] text-white hover:bg-[#1e3a8a]/90 disabled:opacity-50"
          >
            {confirmBankTransfer.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                確認中...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                お振込み完了しました
              </>
            )}
          </Button>
        )}

        {paymentCompleted && (
          <Button
            onClick={() => setLocation('/dashboard')}
            className="w-full bg-green-600 text-white hover:bg-green-600/90"
          >
            ダッシュボードへ戻る
          </Button>
        )}
      </div>

      {/* Support Info */}
      <Card className="border-0 shadow-sm bg-gray-50">
        <CardContent className="p-4">
          <div className="text-xs text-gray-600">
            <p className="font-semibold mb-2">ご不明な点はお気軽にお問い合わせください</p>
            <p>メール：support@shokudo-dx.jp</p>
            <p>電話：0120-XXX-XXXX（平日 9:00～18:00）</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
