/**
 * 食堂DX - Invoices Portfolio Page
 * Design: Corporate Brutalism × Japanese Precision
 * 実tRPC APIベース（ファイルアップロード・AI読み取り・CRUD）
 */

import { useState, useRef } from 'react';
import {
  FileText,
  Search,
  Upload,
  Eye,
  RefreshCw,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Building2,
  Hash,
  Tag,
  Sparkles,
  Loader2,
  Trash2,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { trpc } from '@/lib/trpc';
import {
  formatCurrency,
  formatDate,
  getStatusLabel,
  getStatusColorClass,
} from '@/lib/utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusIcons: Record<string, any> = {
  completed: CheckCircle2,
  processing: Clock,
  failed: AlertCircle,
  pending: Clock,
};

const statusColors: Record<string, string> = {
  completed: 'text-green-600',
  processing: 'text-amber-600',
  failed: 'text-red-600',
  pending: 'text-gray-400',
};

function InvoiceDetailModal({
  invoice,
  onClose,
  onReprocess,
}: {
  invoice: any;
  onClose: () => void;
  onReprocess: (id: number) => void;
}) {
  const StatusIcon = statusIcons[invoice.status] ?? FileText;
  const aiData = invoice.aiExtractedData ? (
    typeof invoice.aiExtractedData === 'string'
      ? JSON.parse(invoice.aiExtractedData)
      : invoice.aiExtractedData
  ) : null;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <FileText className="w-5 h-5 text-[#1e3a8a]" />
            {invoice.vendorName ?? invoice.fileName ?? `請求書 #${invoice.id}`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Status */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div className="flex items-center gap-2">
              <StatusIcon className={cn('w-4 h-4', statusColors[invoice.status])} />
              <span className="text-sm font-semibold text-gray-700">
                ステータス：{getStatusLabel(invoice.status)}
              </span>
            </div>
            <span className="text-xs text-gray-400">
              {new Date(invoice.createdAt).toLocaleString('ja-JP')}
            </span>
          </div>

          {/* File preview */}
          {invoice.fileUrl ? (
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-200 p-8 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-400 mb-3">請求書ファイル</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(invoice.fileUrl, '_blank')}
                className="text-xs"
              >
                <Eye className="w-3.5 h-3.5 mr-1.5" />
                ファイルを開く
              </Button>
            </div>
          ) : null}

          {/* AI Extracted Data */}
          {aiData ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-[#f97316]" />
                <h3 className="text-sm font-bold text-gray-900">AI抽出データ</h3>
                {aiData.confidence && (
                  <Badge variant="outline" className="text-[10px] border-green-200 text-green-700 bg-green-50">
                    精度 {Math.round(aiData.confidence * 100)}%
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Hash, label: '請求書番号', value: invoice.invoiceNumber },
                  { icon: Building2, label: '仕入先', value: invoice.vendorName },
                  { icon: Calendar, label: '請求日', value: invoice.invoiceDate ? formatDate(invoice.invoiceDate) : undefined },
                  { icon: Calendar, label: '支払期限', value: invoice.dueDate ? formatDate(invoice.dueDate) : undefined },
                  { icon: Tag, label: '勘定科目', value: invoice.category },
                ].map(({ icon: Icon, label, value }) =>
                  value ? (
                    <div key={label} className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="w-3.5 h-3.5 text-gray-400" />
                        <span className="text-[11px] text-gray-400 font-medium">{label}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{value}</span>
                    </div>
                  ) : null
                )}
              </div>

              {/* Amount breakdown */}
              <div className="mt-3 bg-[#1e3a8a]/5 border border-[#1e3a8a]/10 rounded-xl p-4">
                <h4 className="text-xs font-bold text-gray-600 mb-3">金額明細</h4>
                <div className="space-y-2">
                  {invoice.amount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">税抜金額</span>
                      <span className="font-semibold font-mono">{formatCurrency(parseFloat(invoice.amount))}</span>
                    </div>
                  )}
                  {invoice.taxAmount && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">消費税</span>
                      <span className="font-semibold font-mono">{formatCurrency(parseFloat(invoice.taxAmount))}</span>
                    </div>
                  )}
                  <Separator />
                  {invoice.totalAmount && (
                    <div className="flex justify-between">
                      <span className="font-bold text-gray-900">合計（税込）</span>
                      <span className="text-lg font-black text-[#1e3a8a] font-mono">
                        {formatCurrency(parseFloat(invoice.totalAmount))}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {invoice.notes && (
                <div className="mt-3 bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-400 mb-1">メモ</div>
                  <div className="text-sm text-gray-700">{invoice.notes}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-sm">
              {invoice.status === 'processing'
                ? 'AIが処理中です。しばらくお待ちください...'
                : invoice.status === 'pending'
                ? 'AI処理待ちです。'
                : 'データの抽出に失敗しました。再処理をお試しください。'}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            {invoice.status === 'failed' || invoice.status === 'pending' ? (
              <Button
                size="sm"
                className="flex-1 bg-[#1e3a8a] hover:bg-[#162d6e] text-white"
                onClick={() => {
                  onReprocess(invoice.id);
                  onClose();
                }}
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                AI再処理
              </Button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Invoices() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();

  // Fetch invoices
  const { data: invoices, isLoading } = trpc.invoices.list.useQuery({
    status: statusFilter === 'all' ? undefined : statusFilter as any,
    limit: 100,
    offset: 0,
  });

  // Upload and analyze mutation
  const uploadAndAnalyze = trpc.invoices.uploadAndAnalyze.useMutation({
    onSuccess: () => {
      utils.invoices.list.invalidate();
      utils.stats.overview.invalidate();
    },
  });

  // Delete mutation
  const deleteInvoice = trpc.invoices.delete.useMutation({
    onSuccess: () => {
      utils.invoices.list.invalidate();
      utils.stats.overview.invalidate();
      toast.success('請求書を削除しました');
    },
    onError: () => toast.error('削除に失敗しました'),
  });

  // Reprocess mutation (use update to re-trigger AI)
  const reprocessInvoice = trpc.invoices.update.useMutation({
    onSuccess: () => {
      utils.invoices.list.invalidate();
      toast.success('ステータスを更新しました');
    },
    onError: () => toast.error('更新に失敗しました'),
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('PDF、JPEG、PNG、WebP形式のファイルのみアップロードできます');
      return;
    }

    // Validate file size (16MB limit)
    if (file.size > 16 * 1024 * 1024) {
      toast.error('ファイルサイズは16MB以下にしてください');
      return;
    }

    setUploading(true);
    try {
      // Read file as base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // Remove data URL prefix (e.g. "data:image/jpeg;base64,")
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Upload and trigger AI analysis
      await uploadAndAnalyze.mutateAsync({
        fileName: file.name,
        mimeType: file.type,
        fileBase64: base64,
      });

      toast.success('アップロード完了！AIが処理を開始しました');
    } catch (err) {
      console.error(err);
      toast.error('アップロードに失敗しました');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredInvoices = (invoices ?? []).filter((inv: any) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      inv.fileName?.toLowerCase().includes(q) ||
      inv.vendorName?.toLowerCase().includes(q) ||
      inv.invoiceNumber?.toLowerCase().includes(q)
    );
  });

  const counts = {
    all: (invoices ?? []).length,
    completed: (invoices ?? []).filter((i: any) => i.status === 'completed').length,
    processing: (invoices ?? []).filter((i: any) => i.status === 'processing').length,
    failed: (invoices ?? []).filter((i: any) => i.status === 'failed').length,
    pending: (invoices ?? []).filter((i: any) => i.status === 'pending').length,
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">請求書管理</h1>
          <p className="text-sm text-gray-500 mt-0.5">アップロードした請求書の一覧</p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold"
            size="sm"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                処理中...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                アップロード
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Onboarding Banner */}
      {(invoices ?? []).length < 3 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1e3a8a] flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-sm font-black">
                {(invoices ?? []).length === 0 ? '1' : (invoices ?? []).length < 3 ? '2' : '3'}
              </span>
            </div>
            <div>
              {(invoices ?? []).length === 0 && (
                <>
                  <p className="text-sm font-bold text-[#1e3a8a] mb-0.5">まずは請求書を1枚アップロードしてみてください</p>
                  <p className="text-xs text-gray-500">PDF・画像をアップロードするだけ。AIが金額・日付・仕入先を自動で読み取ります。</p>
                </>
              )}
              {(invoices ?? []).length >= 1 && (invoices ?? []).length < 3 && (
                <>
                  <p className="text-sm font-bold text-[#1e3a8a] mb-0.5">グッドスタート！あと3枚処理すると、あなたの「節約時間」が表示されます</p>
                  <p className="text-xs text-gray-500">現在{(invoices ?? []).length}枚処理済み。あと{3 - (invoices ?? []).length}枚でダッシュボードに時短カウンターが表示されます。</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'all', label: 'すべて', count: counts.all },
          { key: 'completed', label: '完了', count: counts.completed },
          { key: 'processing', label: '処理中', count: counts.processing },
          { key: 'pending', label: '待機中', count: counts.pending },
          { key: 'failed', label: 'エラー', count: counts.failed },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all',
              statusFilter === key
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {label}
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.5 rounded-full font-bold',
                statusFilter === key ? 'bg-white/20 text-white' : 'bg-white text-gray-500'
              )}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="請求書番号・仕入先名で検索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-9 text-sm border-gray-200"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Invoice List */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-[#1e3a8a]" />
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium mb-1">
                {searchQuery ? '検索結果がありません' : '請求書がまだありません'}
              </p>
              <p className="text-xs mb-4">
                {searchQuery ? '検索条件を変更してください' : 'PDF・JPEG・PNG形式のファイルをアップロードしてください'}
              </p>
              {!searchQuery && (
                <Button
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-[#1e3a8a] text-white"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  最初の請求書をアップロード
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {/* Table header */}
              <div className="hidden lg:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-4 py-2.5 bg-gray-50 text-xs font-semibold text-gray-500 rounded-t-lg">
                <span>請求書</span>
                <span>仕入先</span>
                <span>金額</span>
                <span>ステータス</span>
                <span>操作</span>
              </div>

              {filteredInvoices.map((invoice: any) => {
                const StatusIcon = statusIcons[invoice.status] ?? FileText;
                const amount = invoice.totalAmount
                  ? parseFloat(invoice.totalAmount)
                  : invoice.amount
                  ? parseFloat(invoice.amount)
                  : null;

                return (
                  <div
                    key={invoice.id}
                    className="grid grid-cols-[1fr_auto] lg:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-4 py-3 hover:bg-gray-50 transition-colors items-center"
                  >
                    {/* Invoice info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-[#1e3a8a]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {invoice.fileName ?? `請求書 #${invoice.id}`}
                        </div>
                        <div className="text-xs text-gray-400">
                          {invoice.invoiceDate
                            ? new Date(invoice.invoiceDate).toLocaleDateString('ja-JP')
                            : new Date(invoice.createdAt).toLocaleDateString('ja-JP')}
                          {invoice.invoiceNumber && ` · ${invoice.invoiceNumber}`}
                        </div>
                      </div>
                    </div>

                    {/* Vendor */}
                    <div className="hidden lg:block text-sm text-gray-700 truncate">
                      {invoice.vendorName ?? '—'}
                    </div>

                    {/* Amount */}
                    <div className="hidden lg:block text-sm font-semibold text-gray-900 font-mono">
                      {amount ? formatCurrency(amount) : '—'}
                    </div>

                    {/* Status */}
                    <div className="hidden lg:flex items-center gap-1.5">
                      <StatusIcon className={cn('w-3.5 h-3.5', statusColors[invoice.status])} />
                      <span className={cn('text-xs font-medium', statusColors[invoice.status])}>
                        {getStatusLabel(invoice.status)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {/* Mobile: show status badge */}
                      <div className="lg:hidden">
                        <Badge
                          variant="outline"
                          className={cn('text-xs border-0', getStatusColorClass(invoice.status))}
                        >
                          {getStatusLabel(invoice.status)}
                        </Badge>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-gray-400 hover:text-[#1e3a8a]"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>

                      {(invoice.status === 'failed' || invoice.status === 'pending') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gray-400 hover:text-amber-600"
                          onClick={() => reprocessInvoice.mutate({ id: invoice.id, status: 'pending' })}
                          disabled={reprocessInvoice.isPending}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-gray-400 hover:text-red-500"
                        onClick={() => {
                          if (confirm('この請求書を削除しますか？')) {
                            deleteInvoice.mutate({ id: invoice.id });
                          }
                        }}
                        disabled={deleteInvoice.isPending}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      {selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onReprocess={(id) => reprocessInvoice.mutate({ id, status: 'pending' })}
        />
      )}
    </div>
  );
}
