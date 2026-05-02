/**
 * 食堂DX - 銀行振込決済ページ（リダイレクト）
 * BankTransferCheckout.tsx へリダイレクト
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';

export default function BankTransferPayment() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // URLパラメータを保持したまま BankTransferCheckout にリダイレクト
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const queryString = params.toString();
    const redirectUrl = `/dashboard/payment/bank-transfer-checkout${queryString ? '?' + queryString : ''}`;
    setLocation(redirectUrl);
  }, [setLocation]);

  return null;
}
