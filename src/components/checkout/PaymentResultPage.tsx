'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { storefrontApi } from '../../services/storefrontApi';

export function PaymentResultPage() {
  const params = useSearchParams();
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState<'loading' | 'paid' | 'pending' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const id = params.get('orderId') || sessionStorage.getItem('pending_ssl_order') || '';
    setOrderId(id);
    if (!id) { setStatus('error'); setMessage('Payment reference is unavailable.'); return; }
    storefrontApi.getOrderPayments(id)
      .then(result => {
        const payment = result?.payments?.find((item: any) => item.method === 'SSLCOMMERZ');
        if (payment?.status === 'PAID') {
          sessionStorage.removeItem('pending_ssl_order');
          setStatus('paid');
        } else {
          setStatus('pending');
        }
      })
      .catch(() => { setStatus('error'); setMessage('Could not confirm payment status. Please check your order.'); });
  }, [params]);

  const retryPayment = async () => {
    if (!orderId) return;
    setRetrying(true);
    setMessage('');
    try {
      const result = await storefrontApi.initiatePayment(orderId, 'sslcommerz');
      if (!result?.paymentUrl) throw new Error('SSLCommerz did not provide a payment page.');
      window.location.assign(result.paymentUrl);
    } catch (error: any) {
      setMessage(error?.message || 'Could not restart payment.');
      setRetrying(false);
    }
  };

  return <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-5">
    <h1 className="text-2xl font-bold text-ink">{status === 'paid' ? 'Payment confirmed' : status === 'loading' ? 'Checking payment' : 'Payment not confirmed'}</h1>
    <p className="text-sm text-muted">{status === 'paid' ? 'SSLCommerz confirmed your payment.' : status === 'pending' ? 'Your order remains unpaid. If you completed payment, wait a moment and refresh this page.' : message || 'Please wait while we check your order.'}</p>
    {orderId && <p className="text-xs text-muted">Order: {orderId}</p>}
    {status === 'pending' && <button type="button" disabled={retrying} onClick={retryPayment} className="btn-primary px-5 py-3 disabled:opacity-50">{retrying ? 'Opening payment...' : 'Retry payment'}</button>}
    <div><Link className="text-sm font-semibold text-primary underline" href={orderId ? `/account/orders/${encodeURIComponent(orderId)}` : '/account/orders'}>View order</Link></div>
  </main>;
}
