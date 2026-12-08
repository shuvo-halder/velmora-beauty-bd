import { apiClient, unwrapApiResponse, extractApiError, ApiResponse } from '../lib/api';
import { PaymentInitiationResponse } from '../types/checkout';

export const paymentService = {
  getMethods: async (): Promise<{ cod: boolean; sslcommerz: boolean }> => {
    const res = await apiClient.get('/payment/methods');
    const unwrapped = unwrapApiResponse<any>(res);
    return { cod: true, sslcommerz: Boolean(unwrapped.data?.sslcommerz) };
  },

  getOrderPayments: async (orderId: string): Promise<any> => {
    const res = await apiClient.get(`/payment/order/${encodeURIComponent(orderId)}`);
    return unwrapApiResponse<any>(res).data;
  },

  // POST /payment/initiate
  initiatePayment: async (orderId: string, paymentMethod: string): Promise<ApiResponse<PaymentInitiationResponse>> => {
    try {
      const res = await apiClient.post('/payment/initiate', { orderId, provider: paymentMethod.toUpperCase() });
      const unwrapped = unwrapApiResponse<any>(res);

      if (unwrapped.status === 'error' || !unwrapped.data) {
        return { status: 'error', message: unwrapped.message || 'Payment initiation failed', errors: unwrapped.errors, data: null as any };
      }

      return {
        status: 'success',
        data: {
          orderId: unwrapped.data.orderId || orderId,
          status: unwrapped.data.status || 'pending',
          paymentUrl: unwrapped.data.paymentUrl || unwrapped.data.redirectUrl || unwrapped.data.initResponse?.paymentUrl,
          transactionId: unwrapped.data.paymentId || unwrapped.data.payment?.id
        },
        message: unwrapped.message || null
      };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Payment initiation failed');
      return {
        status: 'error', message, errors, data: null as any
      };
    }
  },

  // Customers can read payment status; only verified provider callbacks can mark it paid.
  verifyPayment: async (paymentId: string, _provider: string): Promise<ApiResponse<{ verified: boolean; orderId?: string }>> => {
    try {
      const res = await apiClient.get(`/payment/${encodeURIComponent(paymentId)}`);
      const unwrapped = unwrapApiResponse<any>(res);

      if (unwrapped.status === 'error' || !unwrapped.data) {
        return {
          status: 'error', message: unwrapped.message || 'Payment verification failed', errors: unwrapped.errors, data: { verified: false } };
      }

      return {
        status: 'success',
        data: {
          verified: unwrapped.data.payment?.status === 'PAID',
          orderId: unwrapped.data.payment?.orderId
        },
        message: unwrapped.message || null
      };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Payment verification failed');
      return {
        status: 'error', message, errors, data: { verified: false }
      };
    }
  }
};

