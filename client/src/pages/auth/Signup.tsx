/**
 * 食堂DX - Signup Page
 * Design: Corporate Brutalism × Japanese Precision
 * 新規登録（Magic Link / Email認証）
 */

import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Mail, Store, ArrowRight, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BrandLogo } from '@/components/BrandLogo';
import { getLoginUrl } from '@/const';
import { toast } from 'sonner';

const benefits = [
  '7日間の無料トライアル',
  'クレジットカード不要',
  'いつでも解約可能',
  'AI読み取り精度98.5%',
];

export default function Signup() {
  const [formData, setFormData] = useState({
    email: '',
    shopName: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.shopName.trim()) {
      toast.error('店舗名を入力してください');
      return;
    }
    setLoading(true);
    // Redirect to Manus OAuth (handles both login and signup)
    window.location.href = getLoginUrl();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2060] via-[#1e3a8a] to-[#1d4ed8] flex items-center justify-center p-4">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative w-full max-w-4xl">
        <div className="grid lg:grid-cols-2 gap-0 bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Left: Benefits */}
          <div
            className="hidden lg:flex flex-col justify-between p-10"
            style={{
              background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)',
            }}
          >
            <BrandLogo variant="white" size="lg" showTagline />

            <div>
              <h2 className="text-3xl font-black text-white mb-3">
                経理の悩みを<br />
                <span className="text-[#f97316]">AIが解決</span>します
              </h2>
              <p className="text-white/70 text-sm leading-relaxed mb-8">
                月平均8時間の経理作業を自動化。
                飲食店経営に集中できる環境を作ります。
              </p>

              <ul className="space-y-3">
                {benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-3 text-white/90 text-sm">
                    <div className="w-5 h-5 rounded-full bg-[#f97316]/20 border border-[#f97316]/40 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-[#f97316]" />
                    </div>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#f97316] text-sm">🛠️</span>
                <div className="text-white text-xs font-semibold">βテスト実施中</div>
              </div>
              <p className="text-white/70 text-xs leading-relaxed">
                飲食店オーナーの声をもとに改善中。ご意見・バグ報告をお待ちしています。
              </p>
              <p className="text-white/50 text-xs mt-1 italic">
                「正直に使ってみて、正直に言ってくれる方が一番の心強いサポーター」
              </p>
            </div>
          </div>

          {/* Right: Form */}
          <div className="p-8 lg:p-10">
            {/* Mobile logo */}
            <div className="flex justify-center mb-6 lg:hidden">
              <BrandLogo size="md" showTagline />
            </div>

            <div className="mb-8">
              <h1 className="text-2xl font-black text-gray-900 mb-2">無料アカウント作成</h1>
              <p className="text-gray-500 text-sm">
                7日間の無料トライアルを今すぐ開始
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="shopName" className="text-sm font-semibold text-gray-700">
                  店舗名 <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="shopName"
                    name="shopName"
                    type="text"
                    placeholder="例：和食ダイニング さくら"
                    value={formData.shopName}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-200"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                  メールアドレス <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="example@restaurant.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10 h-11 border-gray-200"
                    required
                  />
                </div>
              </div>

              <div className="pt-1">
                <p className="text-xs text-gray-400 mb-4">
                  登録することで、
                  <button type="button" onClick={() => toast.info('利用規約は近日公開予定です')} className="text-[#1e3a8a] hover:underline">利用規約</button>
                  および
                  <button type="button" onClick={() => toast.info('プライバシーポリシーは近日公開予定です')} className="text-[#1e3a8a] hover:underline">プライバシーポリシー</button>
                  に同意したものとみなします。
                </p>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-black text-base shadow-lg shadow-orange-500/20"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      アカウント作成中...
                    </>
                  ) : (
                    <>
                      無料で始める
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                すでにアカウントをお持ちの方は{' '}
                <Link href="/auth/login" className="text-[#1e3a8a] font-semibold hover:underline">
                  ログイン
                </Link>
              </p>
            </div>


          </div>
        </div>

        {/* Back to top */}
        <div className="text-center mt-6">
          <Link href="/" className="text-white/60 hover:text-white text-sm transition-colors">
            ← トップページに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
