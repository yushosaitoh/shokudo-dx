/**
 * 食堂DX - Dashboard Layout
 * Design: Corporate Brutalism × Japanese Precision
 * サイドバー付きダッシュボードレイアウト
 */

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  LayoutDashboard,
  FileText,
  Settings,
  CreditCard,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  Store,
  BarChart3,
  PartyPopper,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '@/contexts/AuthContext';
import { trpc } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

const PLAN_LABELS: Record<string, string> = {
  light: 'ライトプラン有効',
  standard: 'スタンダードプラン有効',
  premium: 'プレミアムプラン有効',
  enterprise: 'エンタープライズプラン有効',
};

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

const navItems: NavItem[] = [
  { label: 'ダッシュボード', href: '/dashboard', icon: LayoutDashboard },
  { label: '請求書管理', href: '/dashboard/invoices', icon: FileText },
  { label: '統計・レポート', href: '/dashboard/reports', icon: BarChart3 },
  { label: '請求・プラン', href: '/dashboard/billing', icon: CreditCard },
  { label: '設定', href: '/dashboard/settings', icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();

  // Fetch shop profile for sidebar display
  const { data: shopProfile } = trpc.settings.getProfile.useQuery(undefined, {
    retry: false,
  });

  // Fetch subscription for plan badge
  const { data: subscription } = trpc.subscriptions.get.useQuery(undefined, {
    retry: false,
  });

  const handleLogout = () => {
    logout();
    toast.success('ログアウトしました');
  };

  const displayName = shopProfile?.shopName || user?.name || 'ユーザー';

  // トライアル状態の判定
  const isTrialing = subscription?.status === 'trialing';
  const trialDaysRemaining = isTrialing && subscription?.currentPeriodEnd
    ? Math.max(0, Math.ceil((subscription.currentPeriodEnd - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  const planLabel = isTrialing
    ? `🎉 7日間無料トライアル中（残り${trialDaysRemaining}日）`
    : PLAN_LABELS[subscription?.planId ?? 'light'] ?? 'ライトプラン有効';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-[#2d4fa8]">
        <BrandLogo variant="white" size="md" showTagline />
      </div>

      {/* Shop info */}
      <div className="px-4 py-3 border-b border-[#2d4fa8]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-[#f97316]/20 flex items-center justify-center shrink-0">
            <Store className="w-4 h-4 text-[#f97316]" />
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{displayName}</p>
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0 h-auto leading-4 whitespace-normal ${
                isTrialing
                  ? 'border-green-400/60 text-green-300 bg-green-500/10'
                  : 'border-[#f97316]/50 text-[#f97316]'
              }`}
            >
              {planLabel}
            </Badge>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.href ||
            (item.href !== '/dashboard' && location.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="bg-[#f97316] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-4 border-t border-[#2d4fa8]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-all duration-150 w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>ログアウト</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 bg-[#1e3a8a] shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-[#1e3a8a] flex flex-col">
            <button
              className="absolute top-4 right-4 text-white/70 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="hidden lg:block">
              <h1 className="text-sm font-semibold text-gray-900">
                {navItems.find(item =>
                  location === item.href ||
                  (item.href !== '/dashboard' && location.startsWith(item.href))
                )?.label ?? 'ダッシュボード'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => toast.info('通知機能は近日公開予定です')}
            >
              <Bell className="w-5 h-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-9 px-2">
                  <div className="w-7 h-7 rounded-full bg-[#1e3a8a] flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {displayName[0]?.toUpperCase() ?? 'U'}
                    </span>
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                  <Settings className="w-4 h-4 mr-2" />
                  設定
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/dashboard/billing')}>
                  <CreditCard className="w-4 h-4 mr-2" />
                  プラン・請求
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  ログアウト
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
