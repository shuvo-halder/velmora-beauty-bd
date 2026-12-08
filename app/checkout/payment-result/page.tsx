import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PaymentResultPage } from '../../../src/components/checkout/PaymentResultPage';

export const metadata: Metadata = { title: 'Payment status', robots: { index: false, follow: false } };

export default function PaymentResultRoute() {
  return <Suspense fallback={<div className="p-10 text-center">Checking payment...</div>}><PaymentResultPage /></Suspense>;
}
