import { apiClient, unwrapApiResponse, normalizeProduct, extractApiError, ApiResponse } from '../lib/api';
import { SearchFacetsResponse, SearchResponse } from '../types/storefront';
import { SmartSearchOptions } from '../lib/searchUtils';

export const searchService = {
  search: async (
    query: string,
    page = 1,
    limit = 20,
    options?: SmartSearchOptions
  ): Promise<ApiResponse<SearchResponse>> => {
    const q = (query || '').trim();
    try {
      const res = await apiClient.get('/products', {
        params: {
          ...(q ? { q } : {}),
          page,
          limit,
          ...(options?.category ? { category: options.category } : {}),
          ...(options?.brand ? { brand: Array.isArray(options.brand) ? options.brand.join(',') : options.brand } : {}),
          ...(options?.minPrice !== undefined ? { min_price: options.minPrice } : {}),
          ...(options?.maxPrice !== undefined && options.maxPrice < 100000 ? { max_price: options.maxPrice } : {}),
          ...(options?.inStock || options?.inStockOnly ? { inStock: 'true' } : {}),
          ...(options?.ratingMin ? { minRating: options.ratingMin } : {}),
          ...(options?.sort && ['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc'].includes(options.sort)
            ? { sort: options.sort } : {}),
        },
      });
      const unwrapped = unwrapApiResponse<any>(res);
      if (unwrapped.status === 'error') throw new Error(unwrapped.message || 'Search failed');
      const products = (Array.isArray(unwrapped.data) ? unwrapped.data : []).map(normalizeProduct);
      const total = res.data?.meta?.total ?? products.length;
      return {
        status: 'success',
        message: null,
        data: {
          products,
          total,
          page,
          pageSize: limit,
          totalPages: Math.ceil(total / limit),
          query: q,
          suggestions: { categories: [] },
        },
      };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Search failed');
      return {
        status: 'error',
        message,
        errors,
        data: { products: [], total: 0, page, pageSize: limit, totalPages: 0, query: q },
      };
    }
  },

  getFacets: async (query?: string): Promise<ApiResponse<SearchFacetsResponse>> => {
    try {
      const res = await apiClient.get('/search/facets', { params: query ? { q: query } : {} });
      const unwrapped = unwrapApiResponse<SearchFacetsResponse>(res);
      if (unwrapped.status === 'error' || !unwrapped.data) {
        throw new Error(unwrapped.message || 'Failed to fetch search facets');
      }
      return { status: 'success', data: unwrapped.data, message: null };
    } catch (err: any) {
      const { message, errors } = extractApiError(err, 'Failed to fetch search facets');
      return {
        status: 'error',
        message,
        errors,
        data: { categories: [], brands: [], priceRange: { min: 0, max: 0 } },
      };
    }
  },
};
