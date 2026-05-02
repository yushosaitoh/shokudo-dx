/**
 * 食堂DX - Landing Page (Top Page)
 * Design: Corporate Brutalism × Japanese Precision
 * Primary: #1e3a8a | Accent: #f97316
 * Layout: Asymmetric hero, feature cards, pricing table, FAQ, footer
 */

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { getLoginUrl } from '@/const';

import {
  ScanLine,
  Zap,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Clock,
  Shield,
  TrendingDown,
  FileCheck,
  Menu,
  X,
  Star,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BrandLogo } from '@/components/BrandLogo';
import { PLANS } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Asset URLs
const HERO_DASHBOARD_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663614398310/MfyYdUQvriDfXqc7czcSNA/hero-dashboard-mockup-6aw2Rgt4WzBKtbYGRP2CJE.webp';
const HERO_BG_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663614398310/MfyYdUQvriDfXqc7czcSNA/hero-bg-abstract-TjzCKXDavc7QmATYLn3RSG.webp';
const FEATURE_SCAN_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663614398310/MfyYdUQvriDfXqc7czcSNA/feature-ai-scan-9xZpn6AU78ALSRABYFNRvW.webp';
const FEATURE_SORT_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663614398310/MfyYdUQvriDfXqc7czcSNA/feature-auto-sort-HpytnR2XvVdXRmgdmqgFzh.webp';
const FEATURE_REPORT_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663614398310/MfyYdUQvriDfXqc7czcSNA/feature-report-DKBDjSppaiH8ZitfkdfFL5.webp';

// FAQ data
const faqs = [
  {
    q: '無料プランはいつまで使えますか？',
    a: '無料プランは期間制限なくご利用いただけます。月10枚の請求書処理が含まれており、いつでも有料プランへアップグレードできます。',
  },
  {
    q: 'どんな形式の請求書に対応していますか？',
    a: 'PDF、JPEG、PNG形式の請求書に対応しています。手書きの請求書も高精度で読み取ることができます（精度は書類の状態によります）。',
  },
  {
    q: '会計ソフトとの連携はできますか？',
    a: 'プレミアムプランでは、弥生会計・freee・マネーフォワードとのCSVインポート形式でのデータ連携が可能です。',
  },
  {
    q: 'データのセキュリティは大丈夫ですか？',
    a: 'Supabase（PostgreSQL）を使用し、全データはAES-256で暗号化されています。また、SOC 2 Type II認証取得のインフラを使用しています。',
  },
  {
    q: 'いつでも解約できますか？',
    a: 'はい、いつでも解約できます。解約後は現在の請求期間終了まで引き続きご利用いただけます。データは解約後30日間保持されます。',
  },
  {
    q: '複数店舗での利用は可能ですか？',
    a: 'プレミアムプランでは複数店舗の管理が可能です。店舗ごとにデータを分けて管理でき、まとめてレポートを確認することもできます。',
  },
];

// Stats data
const stats = [
  { value: '1,200+', label: '導入店舗数', icon: Store },
  { value: '98.5%', label: 'AI読み取り精度', icon: CheckCircle2 },
  { value: '10h→6分', label: '月の経理時間（導入店平均）', icon: Clock },
  { value: '¥0', label: '初期費用', icon: TrendingDown },
];

function Store({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

// FAQ Item Component
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-semibold text-gray-900 text-sm lg:text-base">{q}</span>
        <ChevronDown
          className={cn(
            'w-5 h-5 text-gray-400 shrink-0 ml-4 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>
      {open && (
        <div className="px-6 pb-4">
          <p className="text-gray-600 text-sm leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [, navigate] = useLocation();

  const handleCTA = () => navigate('/auth/signup');
  const handleLogin = () => window.location.href = getLoginUrl();

  return (
    <div className="min-h-screen bg-white">
      {/* ===== NAVBAR ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <BrandLogo size="md" showTagline={false} />

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-gray-600 hover:text-[#1e3a8a] font-medium transition-colors">機能</a>
              <a href="#pricing" className="text-sm text-gray-600 hover:text-[#1e3a8a] font-medium transition-colors">料金</a>
              <a href="#faq" className="text-sm text-gray-600 hover:text-[#1e3a8a] font-medium transition-colors">FAQ</a>
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <a href={getLoginUrl()}>
                <Button variant="ghost" size="sm" className="text-gray-700">
                  ログイン
                </Button>
              </a>
              <Button
                size="sm"
                onClick={handleCTA}
                className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-5"
              >
                無料で始める
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
            <a href="#features" className="block text-sm text-gray-700 font-medium py-2" onClick={() => setMobileMenuOpen(false)}>機能</a>
            <a href="#pricing" className="block text-sm text-gray-700 font-medium py-2" onClick={() => setMobileMenuOpen(false)}>料金</a>
            <a href="#faq" className="block text-sm text-gray-700 font-medium py-2" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            <div className="pt-2 flex flex-col gap-2">
              <a href={getLoginUrl()} className="w-full">
                <Button variant="outline" size="sm" className="w-full">ログイン</Button>
              </a>
              <Button size="sm" onClick={handleCTA} className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold">無料で始める</Button>
            </div>
          </div>
        )}
      </header>

      {/* ===== HERO SECTION ===== */}
      <section
        className="relative pt-16 min-h-screen flex items-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0f2060 0%, #1e3a8a 50%, #1d4ed8 100%)',
        }}
      >
        {/* Background image */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${HERO_BG_IMG})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center right',
          }}
        />

        <div className="container relative z-10 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div className="animate-fade-in-up">
              <Badge
                variant="outline"
                className="border-[#f97316]/50 text-[#f97316] bg-[#f97316]/10 mb-6 text-xs font-semibold px-3 py-1"
              >
                🎉 新機能：会計ソフト連携に対応
              </Badge>

              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-6">
                経理に奪われた
                <br />
                <span className="text-[#f97316]">10時間</span>を、
                <br />
                料理と家族に。
              </h1>

              <p className="text-lg text-white/80 mb-8 leading-relaxed max-w-lg">
                請求書撮影→自動仕分け→経費リスト出力。
                月末の残業がゼロに。<br />
                <strong className="text-white">導入店平均：経理作業 10時間→6分/月</strong>
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Button
                  size="lg"
                  onClick={handleCTA}
                  className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-base px-8 h-12 shadow-lg shadow-orange-500/30"
                >
                  無料で始める
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

              </div>

              {/* Trust indicators */}
              <div className="flex flex-wrap items-center gap-4 text-white/60 text-sm">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <span>導入店平均：経理作業 10時間→6分/月</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <span>7日間無料トライアル</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <span>いつでも解約可</span>
                </div>
              </div>
            </div>

            {/* Right: Dashboard mockup */}
            <div className="animate-fade-in-up-delay-2 hidden lg:block">
              <div className="relative">
                <div
                  className="absolute -inset-4 rounded-2xl opacity-30 blur-xl"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #f97316)' }}
                />
                <img
                  src={HERO_DASHBOARD_IMG}
                  alt="食堂DX ダッシュボード"
                  className="relative rounded-2xl shadow-2xl w-full"
                  style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.4)' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 80L1440 80L1440 20C1200 80 960 0 720 40C480 80 240 0 0 20L0 80Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  className="text-center p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1e3a8a]/10 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-5 h-5 text-[#1e3a8a]" />
                  </div>
                  <div className="text-2xl lg:text-3xl font-black text-[#1e3a8a] mb-1 font-mono">
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-14">
            <Badge variant="outline" className="border-[#1e3a8a]/30 text-[#1e3a8a] mb-4 text-xs font-semibold px-3 py-1">
              主要機能
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">
              経理業務を<span className="text-[#1e3a8a]">3ステップ</span>で自動化
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto leading-relaxed">
              撮影・アップロードするだけで、AIが残りの作業をすべて処理します。
              専門知識は一切不要です。
            </p>
          </div>

          {/* Feature 1 */}
          <div className="grid lg:grid-cols-2 gap-10 items-center mb-20">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <ScanLine className="w-3.5 h-3.5" />
                STEP 01
              </div>
              <h3 className="text-2xl lg:text-3xl font-black text-gray-900 mb-4">
                請求書を撮影・アップロード
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                スマートフォンで撮影するか、PDFをドラッグ＆ドロップするだけ。
                手書き・印刷どちらにも対応しています。
              </p>
              <ul className="space-y-3">
                {['PDF・JPEG・PNG対応', '手書き請求書も高精度読み取り', 'スマホアプリから直接撮影可能', '一括アップロード対応'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl" />
              <img
                src={FEATURE_SCAN_IMG}
                alt="AI請求書スキャン"
                className="relative rounded-2xl w-full shadow-lg"
              />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="grid lg:grid-cols-2 gap-10 items-center mb-20">
            <div className="order-2 lg:order-1 relative">
              <div className="absolute -inset-3 bg-gradient-to-br from-orange-50 to-amber-100 rounded-3xl" />
              <img
                src={FEATURE_SORT_IMG}
                alt="AI自動仕分け"
                className="relative rounded-2xl w-full shadow-lg"
              />
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 bg-[#f97316]/10 text-[#f97316] text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <Zap className="w-3.5 h-3.5" />
                STEP 02
              </div>
              <h3 className="text-2xl lg:text-3xl font-black text-gray-900 mb-4">
                AIが自動で仕分け・分類
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                金額・日付・仕入先名を自動抽出し、勘定科目（仕入高・消耗品費・通信費など）
                を自動で分類します。精度は98.5%以上。
              </p>
              <ul className="space-y-3">
                {['金額・日付・仕入先の自動抽出', '勘定科目の自動分類', '消費税の自動計算', '学習機能で精度が向上'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <div className="w-5 h-5 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-orange-600" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#1e3a8a]/10 text-[#1e3a8a] text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                <BarChart3 className="w-3.5 h-3.5" />
                STEP 03
              </div>
              <h3 className="text-2xl lg:text-3xl font-black text-gray-900 mb-4">
                月次レポートを自動生成
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                月末になると自動でレポートを生成。経費の内訳・前月比・仕入先別集計など、
                経営判断に必要な数字がひと目でわかります。
              </p>
              <ul className="space-y-3">
                {['月次経費レポートの自動生成', '前月比・前年比の自動計算', 'CSVエクスポート対応', '会計ソフトへのデータ連携'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl" />
              <img
                src={FEATURE_REPORT_IMG}
                alt="月次レポート自動生成"
                className="relative rounded-2xl w-full shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECURITY SECTION ===== */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="bg-gradient-to-br from-[#1e3a8a] to-[#1d4ed8] rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-6 h-6 text-[#f97316]" />
                  <span className="text-[#f97316] font-bold text-sm">セキュリティ</span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-black text-white mb-4">
                  大切なデータを<br />最高水準で保護
                </h2>
                <p className="text-white/70 leading-relaxed">
                  飲食店の財務データは機密情報です。食堂DXは金融機関レベルのセキュリティで
                  お客様のデータを保護します。
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Shield, title: 'AES-256暗号化', desc: '全データを軍事グレードで暗号化' },
                  { icon: FileCheck, title: 'SOC 2 Type II', desc: '第三者機関による監査済み' },
                  { icon: CheckCircle2, title: 'ISMS認証', desc: '情報セキュリティ管理体制' },
                  { icon: Clock, title: '99.9% SLA', desc: '高可用性インフラを保証' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="bg-white/10 rounded-xl p-4">
                      <Icon className="w-5 h-5 text-[#f97316] mb-2" />
                      <div className="text-white font-semibold text-sm mb-1">{item.title}</div>
                      <div className="text-white/60 text-xs">{item.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PRICING SECTION ===== */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="container">
          <div className="text-center mb-12">
            <Badge variant="outline" className="border-[#1e3a8a]/30 text-[#1e3a8a] mb-4 text-xs font-semibold px-3 py-1">
              料金プラン
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4">
              月額は「コスト」ではなく<span className="text-[#1e3a8a]">「投資」</span>
            </h2>
            <p className="text-gray-500 mb-2">時給1,500円×10時間＝月―1万5,000円の時間節約。月額はその「回収」です。</p>
            <p className="text-gray-400 text-sm mb-8">導入店平均：経理作業 10時間 → 6分/月　・　すべてのプランに7日間無料トライアル付き</p>

            {/* Billing toggle */}
            <div className="inline-flex items-center bg-white border border-gray-200 rounded-full p-1">
              <button
                className={cn(
                  'px-5 py-2 rounded-full text-sm font-semibold transition-all',
                  billingPeriod === 'monthly'
                    ? 'bg-[#1e3a8a] text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                )}
                onClick={() => setBillingPeriod('monthly')}
              >
                月払い
              </button>
              <button
                className={cn(
                  'px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2',
                  billingPeriod === 'yearly'
                    ? 'bg-[#1e3a8a] text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                )}
                onClick={() => setBillingPeriod('yearly')}
              >
                年払い
                <span className="bg-[#f97316] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  2ヶ月分お得
                </span>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PLANS.map((plan) => {
              const price = billingPeriod === 'yearly' && plan.price_yearly
                ? Math.round(plan.price_yearly / 12)
                : plan.price_monthly;

              return (
                <div
                  key={plan.id}
                  className={cn(
                    'relative bg-white rounded-2xl p-6 border-2 transition-all duration-200 card-hover',
                    plan.badge === 'おすすめ'
                      ? 'border-[#1e3a8a] shadow-xl shadow-blue-100'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  {plan.badge === 'おすすめ' && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-[#1e3a8a] text-white text-xs font-bold px-4 py-1 rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" />
                        人気No.1
                      </span>
                    </div>
                  )}

                  <div className="mb-5">
                    <h3 className="text-lg font-black text-gray-900 mb-1">{plan.name}</h3>
                    <p className="text-xs text-gray-500">{plan.description}</p>
                  </div>

                  <div className="mb-5">
                    {plan.price_monthly === 0 ? (
                      <div className="text-3xl font-black text-gray-900">無料</div>
                    ) : (
                      <div>
                        <span className="text-3xl font-black text-gray-900 font-mono">
                          {formatCurrency(price)}
                        </span>
                        <span className="text-gray-400 text-sm">/月</span>
                        {billingPeriod === 'yearly' && plan.price_yearly && (
                          <div className="text-xs text-[#f97316] font-semibold mt-1">
                            年間 {formatCurrency(plan.price_yearly)}（{formatCurrency(plan.price_monthly * 12 - plan.price_yearly)}お得）
                          </div>
                        )}
                        {plan.badge === 'おすすめ' && billingPeriod === 'monthly' && (
                          <div className="mt-2 bg-blue-50 rounded-lg p-2 text-xs">
                            <span className="font-bold text-[#1e3a8a]">月額¥29,800 = 経理バイト2時間分のコスト</span>
                            <br />
                            <span className="text-gray-500">時給1,500円×10時間=<strong className="text-gray-700">¥15,000の時間節約</strong> + 税務リスク回避 = 月額¥29,800は「投資」です。</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <Button
                    className={cn(
                      'w-full mb-5 font-bold',
                      plan.badge === 'おすすめ'
                        ? 'bg-[#1e3a8a] hover:bg-[#162d6e] text-white'
                        : plan.price_monthly === 0
                        ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                        : 'bg-[#f97316] hover:bg-[#ea6c0a] text-white'
                    )}
                    onClick={handleCTA}
                  >
                    {plan.price_monthly === 0 ? '無料で始める' : '7日間無料で試す'}
                  </Button>

                  <ul className="space-y-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <p className="text-center text-gray-400 text-sm mt-8">
            すべてのプランに7日間の無料トライアルが含まれます。いつでも解約可能。
          </p>
        </div>
      </section>

      {/* ===== FAQ SECTION ===== */}
      <section id="faq" className="py-20 bg-white">
        <div className="container max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Badge variant="outline" className="border-[#1e3a8a]/30 text-[#1e3a8a] mb-4 text-xs font-semibold px-3 py-1">
              よくある質問
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900">
              FAQ
            </h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <FaqItem key={i} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20 bg-gradient-to-br from-[#1e3a8a] to-[#1d4ed8]">
        <div className="container text-center">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
            月末の残業を、<span className="text-[#f97316]">今月から</span>ゼロに。
          </h2>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">
            7日間の無料トライアルで、あなたの「節約時間」を実感してください。<br />
            浮いた時間を、新メニュー開発・家族との時間・休息に使いませんか？
          </p>
          <Button
            size="lg"
            onClick={handleCTA}
            className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-lg px-10 h-14 shadow-xl shadow-orange-500/30"
          >
            無料で始める
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="text-white/40 text-sm mt-4">7日間無料トライアル · 初期費用0円 · いつでも解約可 · 導入店平均 10時間→6分/月</p>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div className="lg:col-span-2">
              <BrandLogo variant="white" size="md" showTagline />
              <p className="text-gray-400 text-sm mt-4 leading-relaxed max-w-sm">
                中小飲食店向けのAI経理自動化サービス。
                請求書の自動読み取りから月次レポートまで、
                経理業務をワンストップで自動化します。
              </p>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4 text-gray-300">サービス</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">機能紹介</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">料金プラン</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">よくある質問</a></li>
                <li><button onClick={() => toast.info('ブログは近日公開予定です')} className="hover:text-white transition-colors">ブログ</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-sm mb-4 text-gray-300">法的情報</h4>
              <ul className="space-y-2.5 text-sm text-gray-400">
                <li><button onClick={() => toast.info('利用規約は近日公開予定です')} className="hover:text-white transition-colors">利用規約</button></li>
                <li><button onClick={() => toast.info('プライバシーポリシーは近日公開予定です')} className="hover:text-white transition-colors">プライバシーポリシー</button></li>
                <li><button onClick={() => toast.info('特定商取引法に基づく表記は近日公開予定です')} className="hover:text-white transition-colors">特定商取引法に基づく表記</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              © 2025 食堂DX. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-gray-500 text-xs">
              <span>🔒 SSL暗号化通信</span>
              <span>🛡️ SOC 2 Type II</span>
            </div>
          </div>
        </div>
      </footer>


    </div>
  );
}
