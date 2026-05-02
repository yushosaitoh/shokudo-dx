import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, AlertCircle, Clock, Copy, Download } from 'lucide-react';
import { toast } from 'sonner';

/**
 * 銀行振込決済ページ
 * 
 * デザイン方針：Corporate Brutalism × Japanese Precision
 * - 信頼感のある深い青（#1e3a8a）で振込先情報を強調
 * - 明確な振込手順と期限表示
 * - 手動確認版の実装（初月～3ヶ月）
 */

interface BankTransferData {
  bankName: string;
  branchName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  transferAmount: number;
  orderId: string;
  dueDate: string;
  status: 'pending' | 'confirmed' | 'completed';
}

const mockBankData: BankTransferData = {
  bankName: '楽天銀行',
  branchName: 'ビジネス支店',
  accountType: '普通',
  accountNumber: '1234567',
  accountHolder: '食堂DX',
  transferAmount: 10000,
  orderId: 'INV-2026-0430-001',
  dueDate: '2026-05-07',
  status: 'pending',
};

export default function BankTransfer() {
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'confirmed' | 'completed'>('pending');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleCopyAccountNumber = () => {
    navigator.clipboard.writeText(mockBankData.accountNumber);
    setCopied(true);
    toast.success('口座番号をコピーしました');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentConfirmed = () => {
    setPaymentStatus('confirmed');
    setShowConfirmation(true);
    toast.success('支払い完了の報告を受け付けました。確認中です...');
    
    // 3秒後に自動で「完了」に更新（デモ用）
    setTimeout(() => {
      setPaymentStatus('completed');
      toast.success('ご入金を確認しました。ありがとうございます！');
    }, 3000);
  };

  const handleDownloadInvoice = () => {
    toast.success('請求書をダウンロードしました');
  };

  return (
    <div className="space-y-6">
      {/* ページヘッダー */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">銀行振込でお支払い</h1>
        <p className="text-slate-600 mt-2">スタンダードプラン（月額 ¥10,000）</p>
      </div>

      {/* ステータスアラート */}
      {paymentStatus === 'pending' && (
        <Alert className="border-orange-200 bg-orange-50">
          <Clock className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            <strong>お支払い期限：{mockBankData.dueDate}</strong>
            <br />
            期限までに下記の口座にお振込みください。
          </AlertDescription>
        </Alert>
      )}

      {paymentStatus === 'confirmed' && (
        <Alert className="border-blue-200 bg-blue-50">
          <Clock className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            ご入金確認中です。通常1～2営業日以内に確認が完了します。
          </AlertDescription>
        </Alert>
      )}

      {paymentStatus === 'completed' && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>ご入金を確認しました。</strong>
            <br />
            サービスは即座に有効化されます。ご利用ありがとうございます。
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="transfer-info" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="transfer-info">振込先情報</TabsTrigger>
          <TabsTrigger value="payment-steps">支払い手順</TabsTrigger>
        </TabsList>

        {/* タブ1：振込先情報 */}
        <TabsContent value="transfer-info" className="space-y-4">
          <Card className="border-2 border-slate-200">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-slate-100">
              <CardTitle className="text-slate-900">振込先情報</CardTitle>
              <CardDescription>
                以下の口座にお振込みください
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* 銀行情報 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 左列 */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-600">銀行名</label>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      {mockBankData.bankName}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-600">支店名</label>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      {mockBankData.branchName}
                    </p>
                  </div>
                </div>

                {/* 右列 */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-600">口座種別</label>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      {mockBankData.accountType}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-600">口座番号</label>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-lg font-bold text-slate-900 font-mono">
                        {mockBankData.accountNumber}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyAccountNumber}
                        className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 口座名義 */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <label className="text-sm font-semibold text-slate-600">口座名義</label>
                <p className="text-lg font-bold text-slate-900 mt-2">
                  {mockBankData.accountHolder}
                </p>
              </div>

              {/* 振込金額 */}
              <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
                <label className="text-sm font-semibold text-blue-900">振込金額</label>
                <p className="text-3xl font-bold text-blue-900 mt-2">
                  ¥{mockBankData.transferAmount.toLocaleString()}
                </p>
                <p className="text-xs text-blue-700 mt-2">
                  ※振込手数料はお客様ご負担でお願いいたします
                </p>
              </div>

              {/* 注文ID */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <label className="text-sm font-semibold text-slate-600">注文ID（摘要欄に記入）</label>
                <div className="flex items-center gap-2 mt-2">
                  <p className="text-lg font-bold text-slate-900 font-mono">
                    {mockBankData.orderId}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(mockBankData.orderId);
                      toast.success('注文IDをコピーしました');
                    }}
                    className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* 重要な注意 */}
              <Alert className="border-amber-200 bg-amber-50">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800 text-sm">
                  <strong>重要：</strong> 振込の際、摘要欄（備考欄）に上記の注文IDを必ず記入してください。
                  記入がないと入金確認ができない場合があります。
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* 支払い確認セクション */}
          <Card>
            <CardHeader>
              <CardTitle className="text-slate-900">支払い確認</CardTitle>
              <CardDescription>
                お振込み完了後、下記ボタンをクリックしてください
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {paymentStatus === 'pending' && (
                <Button
                  onClick={handlePaymentConfirmed}
                  size="lg"
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                >
                  お振込み完了しました
                </Button>
              )}

              {paymentStatus === 'confirmed' && (
                <Button disabled size="lg" className="w-full">
                  <Clock className="h-4 w-4 mr-2" />
                  確認中...
                </Button>
              )}

              {paymentStatus === 'completed' && (
                <Button disabled size="lg" className="w-full bg-green-600">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  ご入金確認完了
                </Button>
              )}

              <p className="text-xs text-slate-500 text-center">
                通常、ご入金から1～2営業日以内に確認が完了します。
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* タブ2：支払い手順 */}
        <TabsContent value="payment-steps" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-slate-900">銀行振込の手順</CardTitle>
              <CardDescription>
                以下の手順に従ってお振込みください
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* ステップ1 */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold">
                    1
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">ご利用の銀行にアクセス</h3>
                  <p className="text-slate-600 mt-2">
                    ご利用の銀行のウェブサイトまたはATMにアクセスしてください。
                  </p>
                </div>
              </div>

              {/* ステップ2 */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold">
                    2
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">振込先情報を入力</h3>
                  <p className="text-slate-600 mt-2">
                    上記の銀行名、支店名、口座番号、口座名義を入力してください。
                  </p>
                </div>
              </div>

              {/* ステップ3 */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold">
                    3
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">金額と摘要欄を確認</h3>
                  <p className="text-slate-600 mt-2">
                    振込金額が <strong>¥{mockBankData.transferAmount.toLocaleString()}</strong> であることを確認し、
                    摘要欄（備考欄）に <strong>{mockBankData.orderId}</strong> を記入してください。
                  </p>
                </div>
              </div>

              {/* ステップ4 */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold">
                    4
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">振込を実行</h3>
                  <p className="text-slate-600 mt-2">
                    確認後、振込を実行してください。
                  </p>
                </div>
              </div>

              {/* ステップ5 */}
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-600 text-white font-bold">
                    5
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">支払い完了を報告</h3>
                  <p className="text-slate-600 mt-2">
                    上の「振込先情報」タブに戻り、「お振込み完了しました」ボタンをクリックしてください。
                  </p>
                </div>
              </div>

              {/* よくある質問 */}
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mt-6">
                <h4 className="font-semibold text-slate-900 mb-3">よくある質問</h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-800">Q. 振込手数料は誰が負担しますか？</p>
                    <p className="text-slate-600 mt-1">A. 振込手数料はお客様ご負担でお願いいたします。</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Q. 入金確認にはどのくらい時間がかかりますか？</p>
                    <p className="text-slate-600 mt-1">A. 通常1～2営業日以内に確認が完了します。</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Q. 摘要欄に記入を忘れた場合はどうなりますか？</p>
                    <p className="text-slate-600 mt-1">A. 記入がない場合、入金確認ができない可能性があります。その場合はお問い合わせください。</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 請求書ダウンロード */}
      <Card>
        <CardHeader>
          <CardTitle className="text-slate-900">請求書</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleDownloadInvoice}
            className="w-full border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 mr-2" />
            請求書をダウンロード（PDF）
          </Button>
        </CardContent>
      </Card>

      {/* サポート情報 */}
      <Card className="bg-gradient-to-r from-slate-50 to-slate-100 border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">ご不明な点がある場合</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-700">
            ご質問やご不明な点がございましたら、
            <a href="mailto:support@shokudo-dx.jp" className="text-orange-600 hover:text-orange-700 font-semibold">
              support@shokudo-dx.jp
            </a>
            までお気軽にお問い合わせください。
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
