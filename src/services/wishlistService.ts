import { apiClient, unwrapApiResponse, normalizeProduct, extractApiError, ApiResponse } from '../lib/api';
import { Product } from '../types/storefront';

export const wishlistService = {
  // GET /wishlist
  getWishlist: async (): Promise<ApiResponse<Product[]>> => {
    try {
      const res = await apiClient.get('/wishlist');
      const unwrapped = unwrapApiResponse<any>(res);

      if (unwrapped.status === 'error') {
        return { status: 'error', message: unwrapped.message || 'Failed to load wishlist', data: [] };
      }

      const rawList = Array.isArray(unwrapped.data) ? unwrapped.data : (unwrapped.data?.wishlist?.items || unwrapped.data?.items || unwrapped.data?.products || []);
      const products = rawList.map((item: any) => {
        const product = item.product || item;
        const variantStock = (product.variants || []).reduce((sum: number, variant: any) => sum + (variant.inventories || []).reduce((quantity: number, inventory: any) => quantity + Number(inventory.quantityAvailable || 0), 0), 0);
        return normalizeProduct({
          ...product,
          stock: product.trackInventory === false ? 10 : ((product.inventory?.quantityAvailable || 0) + variantStock),
        });
      });
      return { status: 'success', message: null, data: products };
    } catch (err: any) {
      return { status: 'error', message: extractApiError(err, 'Failed to load wishlist').message, data: [] };
    }
  },

  // POST /wishlist
  addToWishlist: async (productId: string): Promise<ApiResponse<boolean>> => {
    try {
      const res = await apiClient.post(`/wishlist/${encodeURIComponent(productId)}`);
      const unwrapped = unwrapApiResponse<any>(res);
      return { status: unwrapped.status, data: unwrapped.status === 'success', message: unwrapped.message || null };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Failed to add to wishlist');
      return {
        status: 'error', message, errors, data: false
      };
    }
  },

  // DELETE /wishlist/:id
  removeFromWishlist: async (productId: string): Promise<ApiResponse<boolean>> => {
    try {
      const res = await apiClient.delete(`/wishlist/${encodeURIComponent(productId)}`);
      const unwrapped = unwrapApiResponse<any>(res);
      return { status: unwrapped.status, data: unwrapped.status === 'success', message: unwrapped.message || null };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Failed to remove from wishlist');
      return {
        status: 'error', message, errors, data: false
      };
    }
  }
};

