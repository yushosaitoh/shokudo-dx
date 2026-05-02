/**
 * 食堂DX - Reports Page
 * Design: Corporate Brutalism × Japanese Precision
 * 実tRPC APIベース（月次統計・カテゴリ別・トレンドグラフ）
 */

import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, BarChart3, Loader2 } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/lib/trpc';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const CATEGORY_COLORS: Record<string, string> = {
  '食材仕入': '#1e3a8a',
  '飲料仕入': '#3b82f6',
  '消耗品費': '#f97316',
  '水道光熱費': '#fb923c',
  '通信費': '#a855f7',
  '広告宣伝費': '#ec4899',
  '修繕費': '#14b8a6',
  'その他': '#94a3b8',
};

function CustomTooltipAmount({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-900 mb-1">{label}</p>
        <p className="text-[#1e3a8a] font-semibold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

// Generate last 12 months as options
function getMonthOptions() {
  const options = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${d.getFullYear()}年${d.getMonth() + 1}月`;
    options.push({ value, label });
  }
  return options;
}

export default function Reports() {
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);

  const monthOptions = useMemo(() => getMonthOptions(), []);

  const [year, month] = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    return [y, m];
  }, [selectedMonth]);

  const { data: monthlyStats, isLoading: monthlyLoading } = trpc.stats.monthly.useQuery({ year, month });
  const { data: trendData, isLoading: trendLoading } = trpc.stats.trend.useQuery({ months: 6 });

  const chartData = (trendData ?? []).map((r: any) => ({
    month: r.month.slice(5) + '月',
    amount: r.total,
    count: r.count,
  }));

  const categoryData = (monthlyStats?.categoryBreakdown ?? []).map((r: any) => ({
    name: r.category ?? 'その他',
    value: r.total,
    color: CATEGORY_COLORS[r.category ?? 'その他'] ?? '#94a3b8',
  }));

  const totalCategoryAmount = categoryData.reduce((s: number, d: any) => s + d.value, 0);

  const isLoading = monthlyLoading || trendLoading;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">統計・レポート</h1>
          <p className="text-sm text-gray-500 mt-0.5">経費の傾向と分析</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-36 h-9 text-sm border-gray-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.info('CSVエクスポートは近日公開予定です')}
            className="h-9 text-sm border-gray-200"
          >
            CSVエクスポート
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-[#1e3a8a]" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: '当月総経費',
                value: formatCurrency(monthlyStats?.totalAmount ?? 0),
                sub: monthlyStats?.changeRate !== undefined
                  ? `前月比 ${monthlyStats.changeRate > 0 ? '+' : ''}${monthlyStats.changeRate}%`
                  : '—',
                trend: (monthlyStats?.changeRate ?? 0) > 0 ? 'up' : 'down',
                icon: BarChart3,
                color: 'text-[#1e3a8a]',
                bg: 'bg-blue-50',
              },
              {
                label: '当月件数',
                value: `${monthlyStats?.totalCount ?? 0}件`,
                sub: `前月 ${monthlyStats?.prevTotalCount ?? 0}件`,
                trend: null,
                icon: BarChart3,
                color: 'text-[#f97316]',
                bg: 'bg-orange-50',
              },
              {
                label: '前月経費',
                value: formatCurrency(monthlyStats?.prevTotalAmount ?? 0),
                sub: '比較基準',
                trend: null,
                icon: BarChart3,
                color: 'text-gray-600',
                bg: 'bg-gray-50',
              },
              {
                label: '月次変化率',
                value: `${monthlyStats?.changeRate !== undefined ? (monthlyStats.changeRate > 0 ? '+' : '') + monthlyStats.changeRate : '—'}%`,
                sub: (monthlyStats?.changeRate ?? 0) > 0 ? '増加傾向' : (monthlyStats?.changeRate ?? 0) < 0 ? '削減傾向' : '変化なし',
                trend: (monthlyStats?.changeRate ?? 0) > 0 ? 'up' : 'down',
                icon: (monthlyStats?.changeRate ?? 0) > 0 ? TrendingUp : TrendingDown,
                color: (monthlyStats?.changeRate ?? 0) > 0 ? 'text-red-600' : 'text-green-600',
                bg: (monthlyStats?.changeRate ?? 0) > 0 ? 'bg-red-50' : 'bg-green-50',
              },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <Card key={i} className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                        <Icon className={`w-4 h-4 ${stat.color}`} />
                      </div>
                    </div>
                    <div className="text-xl font-black text-gray-900 font-mono">{stat.value}</div>
                    <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
                    <div className={`text-xs mt-1 font-medium ${stat.trend === 'up' ? 'text-red-500' : stat.trend === 'down' ? 'text-green-500' : 'text-gray-400'}`}>
                      {stat.sub}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Trend Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-gray-900">月次経費推移（過去6ヶ月）</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-gray-400 text-sm">
                  データがありません
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${Math.round(v / 10000)}万`}
                    />
                    <Tooltip content={<CustomTooltipAmount />} />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#1e3a8a"
                      strokeWidth={2.5}
                      fill="url(#colorAmount)"
                      dot={{ fill: '#1e3a8a', r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <div className="grid lg:grid-cols-2 gap-4">
            {/* Pie Chart */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-gray-900">勘定科目別内訳</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryData.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-gray-400 text-sm">
                    当月のデータがありません
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {categoryData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        formatter={(value) => (
                          <span className="text-xs text-gray-600">{value}</span>
                        )}
                      />
                      <Tooltip
                        formatter={(value: number) => [formatCurrency(value), '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Category List */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold text-gray-900">カテゴリ別詳細</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryData.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-gray-400 text-sm">
                    当月のデータがありません
                  </div>
                ) : (
                  <div className="space-y-3">
                    {categoryData.map((cat: any) => {
                      const pct = totalCategoryAmount > 0
                        ? Math.round((cat.value / totalCategoryAmount) * 100)
                        : 0;
                      return (
                        <div key={cat.name}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: cat.color }}
                              />
                              <span className="text-xs font-medium text-gray-700">{cat.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">{pct}%</span>
                              <span className="text-xs font-semibold text-gray-900 font-mono">
                                {formatCurrency(cat.value)}
                              </span>
                            </div>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, backgroundColor: cat.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
