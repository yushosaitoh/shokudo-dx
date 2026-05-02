/**
 * 食堂DX - Auth Context
 * 実tRPC認証ベースの状態管理
 */

import React, { createContext, useContext } from 'react';
import { trpc } from '@/lib/trpc';
import { getLoginUrl } from '@/const';
import { useLocation } from 'wouter';

interface User {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  role: 'admin' | 'user';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: unknown;
  isAuthenticated: boolean;
  logout: () => void;
  // Legacy compatibility helpers (no-ops or derived)
  profile: null;
  updateProfile: (updates: Record<string, unknown>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();

  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      navigate('/');
    },
  });

  // Subscription update mutation
  const updateSubscriptionMutation = trpc.subscriptions.update.useMutation();

  const logout = () => {
    logoutMutation.mutate();
  };

  const updateProfile = async (updates: Record<string, unknown>) => {
    // Handle subscription status updates
    if (updates.subscription_status) {
      try {
        await updateSubscriptionMutation.mutateAsync({
          status: updates.subscription_status as any,
        });
      } catch (error) {
        console.error('Failed to update subscription status:', error);
        throw error;
      }
    }
  };

  const user = meQuery.data ?? null;
  const loading = meQuery.isLoading;
  const error = meQuery.error;
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user: user as User | null,
        loading,
        error,
        isAuthenticated,
        logout,
        // Legacy compatibility (profile is now managed per-page via settings API)
        profile: null,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// トライアル状態を判定するヘルパー関数（後方互換性のため残す）
export function isTrialing(sub: { status?: string; currentPeriodEnd?: number | null } | null): boolean {
  if (!sub) return false;
  return sub.status === 'trialing';
}

// トライアル残り日数を計算するヘルパー関数
export function getTrialDaysRemaining(trialEndsAt: number | null | undefined): number {
  if (!trialEndsAt) return 0;
  const now = Date.now();
  const daysRemaining = Math.ceil((trialEndsAt - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, daysRemaining);
}
