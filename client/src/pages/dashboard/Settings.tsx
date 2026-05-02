/**
 * 食堂DX - Settings Page
 * Design: Corporate Brutalism × Japanese Precision
 * 店舗情報・請求書保存期間・通知設定
 */

import { useState, useEffect } from 'react';
import { Store, Phone, MapPin, Clock, Bell, Save, Loader2, User, Building2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const retentionOptions = [
  { value: '12', label: '1年間' },
  { value: '24', label: '2年間' },
  { value: '36', label: '3年間' },
  { value: '60', label: '5年間' },
  { value: '84', label: '7年間（推奨）' },
  { value: '120', label: '10年間' },
];

export default function Settings() {
  const utils = trpc.useUtils();
  const { data: profile, isLoading } = trpc.settings.getProfile.useQuery();
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    businessType: '',
    fiscalMonthStart: 1,
    invoice_retention_months: '84',
  });
  const [notifications, setNotifications] = useState({
    processing_complete: true,
    error_alert: true,
    monthly_report: true,
    plan_renewal: true,
  });

  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        shopName: profile.shopName ?? '',
        ownerName: profile.ownerName ?? '',
        email: profile.email ?? '',
        phone: profile.phone ?? '',
        address: profile.address ?? '',
        businessType: profile.businessType ?? '',
        fiscalMonthStart: profile.fiscalMonthStart ?? 1,
      }));
    }
  }, [profile]);

  const updateMutation = trpc.settings.updateProfile.useMutation({
    onSuccess: () => {
      utils.settings.getProfile.invalidate();
      toast.success('設定を保存しました');
    },
    onError: (err) => {
      toast.error(`保存に失敗しました: ${err.message}`);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = () => {
    if (!formData.shopName.trim()) {
      toast.error('店舗名を入力してください');
      return;
    }
    updateMutation.mutate({
      shopName: formData.shopName,
      ownerName: formData.ownerName || undefined,
      email: formData.email || undefined,
      phone: formData.phone || undefined,
      address: formData.address || undefined,
      businessType: formData.businessType || undefined,
      fiscalMonthStart: formData.fiscalMonthStart,
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a8a]" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black text-gray-900">設定</h1>
        <p className="text-sm text-gray-500 mt-0.5">店舗情報と各種設定を管理します</p>
      </div>

      {/* Shop Info */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Store className="w-4 h-4 text-[#1e3a8a]" />
            店舗情報
          </CardTitle>
          <CardDescription className="text-xs">
            請求書や月次レポートに表示される店舗情報を設定します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shopName" className="text-sm font-semibold text-gray-700">
                店舗名 <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="shopName"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  placeholder="例：和食ダイニング さくら"
                  className="pl-9 h-10 border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ownerName" className="text-sm font-semibold text-gray-700">
                オーナー名
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="ownerName"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  placeholder="例：山田太郎"
                  className="pl-9 h-10 border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                メールアドレス
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="例：info@yamada-shokudo.jp"
                className="h-10 border-gray-200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">
                電話番号
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="例：03-1234-5678"
                  className="pl-9 h-10 border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address" className="text-sm font-semibold text-gray-700">
                住所
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="例：東京都渋谷区神南1-2-3"
                  className="pl-9 h-10 border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessType" className="text-sm font-semibold text-gray-700">
                業態
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="businessType"
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  placeholder="例：定食屋、居酒屋、カフェ"
                  className="pl-9 h-10 border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscalMonthStart" className="text-sm font-semibold text-gray-700">
                会計年度開始月
              </Label>
              <Select
                value={String(formData.fiscalMonthStart)}
                onValueChange={(v) => setFormData(prev => ({ ...prev, fiscalMonthStart: Number(v) }))}
              >
                <SelectTrigger className="h-10 border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <SelectItem key={m} value={String(m)}>{m}月</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoice Retention */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1e3a8a]" />
            請求書の保存期間
          </CardTitle>
          <CardDescription className="text-xs">
            アップロードした請求書データの保存期間を設定します。
            税務上の観点から7年間の保存を推奨します。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">保存期間</Label>
            <Select
              value={formData.invoice_retention_months}
              onValueChange={(value) =>
                setFormData(prev => ({ ...prev, invoice_retention_months: value }))
              }
            >
              <SelectTrigger className="h-10 border-gray-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {retentionOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400">
              ※ 保存期間終了後、データは自動的に削除されます
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#1e3a8a]" />
            通知設定
          </CardTitle>
          <CardDescription className="text-xs">
            メール通知の受信設定を管理します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              key: 'processing_complete',
              label: '処理完了通知',
              desc: '請求書の処理が完了したときに通知',
            },
            {
              key: 'error_alert',
              label: 'エラーアラート',
              desc: '処理エラーが発生したときに通知',
            },
            {
              key: 'monthly_report',
              label: '月次レポート',
              desc: '月末に月次レポートをメールで送信',
            },
            {
              key: 'plan_renewal',
              label: 'プラン更新通知',
              desc: 'プランの更新日7日前に通知',
            },
          ].map((item, i) => (
            <div key={item.key}>
              {i > 0 && <Separator className="mb-4" />}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-gray-900">{item.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
                </div>
                <Switch
                  checked={notifications[item.key as keyof typeof notifications]}
                  onCheckedChange={(checked) =>
                    setNotifications(prev => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="bg-[#1e3a8a] hover:bg-[#162d6e] text-white font-bold px-8"
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              設定を保存
            </>
          )}
        </Button>
      </div>

      {/* Danger Zone */}
      <Card className="border-0 shadow-sm border-red-100">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold text-red-600">危険な操作</CardTitle>
          <CardDescription className="text-xs">
            これらの操作は取り消せません。慎重に行ってください。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
            <div>
              <div className="text-sm font-semibold text-gray-900">すべてのデータを削除</div>
              <div className="text-xs text-gray-400 mt-0.5">
                アップロードした請求書と抽出データをすべて削除します
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-red-200 text-red-600 hover:bg-red-50 text-xs"
              onClick={() => toast.error('この機能は安全のため無効化されています（デモ版）')}
            >
              削除
            </Button>
          </div>
          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
            <div>
              <div className="text-sm font-semibold text-gray-900">アカウントを削除</div>
              <div className="text-xs text-gray-400 mt-0.5">
                アカウントとすべてのデータを完全に削除します
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-red-200 text-red-600 hover:bg-red-50 text-xs"
              onClick={() => toast.error('この機能は安全のため無効化されています（デモ版）')}
            >
              削除
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
