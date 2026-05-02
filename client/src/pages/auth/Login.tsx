/**
 * 食堂DX - Login Page
 * Manus OAuth 認証
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { Loader2 } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { getLoginUrl } from '@/const';
import { trpc } from '@/lib/trpc';

export default function Login() {
  const [, navigate] = useLocation();
  const { data: user, isLoading } = trpc.auth.me.useQuery();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        // Already logged in, redirect to dashboard
        navigate('/dashboard');
      } else {
        // Redirect to Manus OAuth
        window.location.href = getLoginUrl();
      }
    }
  }, [user, isLoading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <BrandLogo size="lg" showTagline />
        <div className="mt-8 flex items-center justify-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>ログインページへ移動中...</span>
        </div>
      </div>
    </div>
  );
}
