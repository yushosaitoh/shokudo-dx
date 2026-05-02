/**
 * 食堂DX - Dashboard Overview Page
 * Design: Corporate Brutalism × Japanese Precision
 * 実tRPC APIベース
 */

import { Link } from 'wouter';
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Upload,
  Loader2,
  Timer,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { formatCurrency, formatDate, getStatusLabel, getStatusColorClass } from '@/lib/utils';
import { cn } from '@/lib/utils';

// Custom Tooltip for chart
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-900 mb-2">{label}</p>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: entry.fill }} />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-semibold text-gray-900">{entry.value}枚</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function Overview() {
  const { data: stats, isLoading: statsLoading } = trpc.stats.overview.useQuery();
  const { data: recentInvoicesRaw, isLoading: invoicesLoading } = trpc.invoices.list.useQuery({
    limit: 5,
    offset: 0,
  });

  const now = new Date();
  const monthLabel = `${now.getFullYear()}年${now.getMonth() + 1}月`;

  if (statsLoading) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-[#1e3a8a]" />
      </div>
    );
  }

  const totalCount = stats?.totalCount ?? 0;
  const completedCount = stats?.allTimeCounts?.completed ?? 0;
  const processingCount = stats?.allTimeCounts?.processing ?? 0;
  const failedCount = stats?.allTimeCounts?.failed ?? 0;
  const totalAmount = stats?.totalAmount ?? 0;
  const changeRate = stats?.changeRate ?? 0;

  const kpiCards = [
    {
      title: '今月の処理枚数',
      value: totalCount.toLocaleString(),
      unit: '枚',
      change: changeRate >= 0 ? `+${changeRate}%` : `${changeRate}%`,
      positive: changeRate >= 0,
      icon: FileText,
      color: 'text-[#1e3a8a]',
      bg: 'bg-blue-50',
    },
    {
      title: '処理完了',
      value: completedCount.toLocaleString(),
      unit: '枚',
      change: totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : '0%',
      positive: true,
      icon: CheckCircle2,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: '処理中',
      value: processingCount.toLocaleString(),
      unit: '枚',
      change: totalCount > 0 ? `${Math.round((processingCount / totalCount) * 100)}%` : '0%',
      positive: null,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: 'エラー',
      value: failedCount.toLocaleString(),
      unit: '枚',
      change: totalCount > 0 ? `${Math.round((failedCount / totalCount) * 100)}%` : '0%',
      positive: failedCount === 0,
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  ];

  // 時短カウンター計算（今月の処理済み請求書 × 15分）
  // stats.totalCount は今月分の処理済み枚数（完了のみ）
  const thisMonthCompleted = stats?.totalCount ?? 0;
  const timeSavedMinutes = thisMonthCompleted * 15;
  const timeSavedHours = Math.floor(timeSavedMinutes / 60);
  const timeSavedRemainingMinutes = timeSavedMinutes % 60;
  const timeSavedDisplay = timeSavedHours > 0
    ? `${timeSavedHours}時間${timeSavedRemainingMinutes > 0 ? timeSavedRemainingMinutes + '分' : ''}`
    : `${timeSavedMinutes}分`;

  // 浮いた時間でできること
  const timeSavedActivities = [
    { threshold: 0, text: '最初の1枚をアップロードしてみましょう' },
    { threshold: 1, text: '新メニューのアイデアを考える時間' },
    { threshold: 4, text: '家族と夕食を食べる時間' },
    { threshold: 8, text: '半日の休暇' },
    { threshold: 24, text: '丸1日のお休み' },
  ];
  const currentActivity = [...timeSavedActivities]
    .reverse()
    .find(a => timeSavedHours >= a.threshold) ?? timeSavedActivities[0];

  // Trend chart data
  const chartData = (stats?.trend ?? []).map(t => ({
    month: `${t.month}月`,
    枚数: t.count,
    金額: Math.round(t.total / 10000), // 万円単位
  })).reverse();

  const recentInvoices = recentInvoicesRaw ?? [];

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">ダッシュボード</h1>
          <p className="text-sm text-gray-500 mt-0.5">{monthLabel}の処理状況</p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/invoices">
            <Button
              className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold"
              size="sm"
            >
              <Upload className="w-4 h-4 mr-2" />
              請求書をアップロード
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', card.bg)}>
                    <Icon className={cn('w-[18px] h-[18px]', card.color)} />
                  </div>
                  {card.positive !== null && (
                    <span
                      className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full',
                        card.positive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      )}
                    >
                      {card.change}
                    </span>
                  )}
                  {card.positive === null && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                      {card.change}
                    </span>
                  )}
                </div>
                <div className="text-2xl font-black text-gray-900 font-mono mb-0.5">
                  {card.value}
                  <span className="text-sm font-normal text-gray-400 ml-1">{card.unit}</span>
                </div>
                <div className="text-xs text-gray-500">{card.title}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 時短カウンター */}
      <Card className="border-0 shadow-sm bg-gradient-to-br from-[#1e3a8a] to-[#1d4ed8] text-white">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Timer className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-white/60 mb-0.5">今月の時短</div>
                <div className="text-3xl font-black font-mono">
                  {thisMonthCompleted === 0 ? '—' : timeSavedDisplay}
                </div>
                <div className="text-xs text-white/60 mt-0.5">
                  今月{thisMonthCompleted}枚 × 15分（1枚あたりの平均手作業時間）
                </div>
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-xs text-white/60 mb-1">浮いた時間でできること</div>
              <div className="text-sm font-semibold text-[#f97316]">{currentActivity.text}</div>
              <div className="text-xs text-white/50 mt-1">新メニュー開発・家族との時間・休息</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats + Chart */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Total Amount */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center">
                <TrendingUp className="w-[18px] h-[18px] text-purple-600" />
              </div>
              <div>
                <div className="text-xs text-gray-500">今月の経費合計</div>
                <div className="text-xl font-black text-gray-900 font-mono">
                  {formatCurrency(totalAmount)}
                </div>
              </div>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6] rounded-full"
                style={{ width: `${Math.min(changeRate + 50, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>前月比</span>
              <span className={changeRate >= 0 ? 'text-green-600' : 'text-red-600'}>
                {changeRate >= 0 ? '+' : ''}{changeRate}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Trend Chart */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-bold text-gray-700">月次処理枚数トレンド（過去6ヶ月）</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={chartData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="枚数" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[140px] flex items-center justify-center text-gray-400 text-sm">
                データがありません
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3 pt-4 px-4 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold text-gray-700">最近の請求書</CardTitle>
          <Link href="/dashboard/invoices">
            <Button variant="ghost" size="sm" className="text-xs text-[#1e3a8a] font-semibold h-7 px-2">
              すべて見る
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {invoicesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
          ) : recentInvoices.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">請求書がまだありません</p>
              <Link href="/dashboard/invoices">
                <Button size="sm" className="mt-3 bg-[#1e3a8a] text-white">
                  最初の請求書をアップロード
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentInvoices.map((invoice: any) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-gray-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {invoice.vendorName ?? invoice.fileName ?? '請求書'}
                      </div>
                      <div className="text-xs text-gray-400">
                        {invoice.invoiceDate
                          ? new Date(invoice.invoiceDate).toLocaleDateString('ja-JP')
                          : formatDate(invoice.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        {invoice.amount ? formatCurrency(invoice.amount) : '—'}
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn('text-xs border-0', getStatusColorClass(invoice.status))}
                    >
                      {getStatusLabel(invoice.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
