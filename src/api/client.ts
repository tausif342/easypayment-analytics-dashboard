// ─── Easy Payment Analytics Dashboard — API Client ─────────────────────────

import type {
  Merchant,
  PaymentMethodInfo,
  TransactionListResponse,
  TransactionFilters,
  StatsResponse,
} from '../types';

/**
 * Lightweight HTTP client for the Easy Payment gateway.
 *
 * Every method adds the `X-Api-Key` header and optionally the `X-Merchant-Id`
 * header so that the backend can authenticate and scope the request.
 */
export class EasyPaymentClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly merchantId: string;

  constructor(baseUrl: string, apiKey: string, merchantId: string) {
    // Strip trailing slash for consistent URL construction
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.apiKey = apiKey;
    this.merchantId = merchantId;
  }

  // ─── Internal helpers ──────────────────────────────────────────────────

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'X-Api-Key': this.apiKey,
      'X-Merchant-Id': this.merchantId,
    };
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: { ...this.headers(), ...options.headers },
    });

    if (!res.ok) {
      let message = `API error ${res.status}`;
      try {
        const body = (await res.json()) as { message?: string; error?: string };
        if (body.message) message = body.message;
        else if (body.error) message = body.error;
      } catch { /* ignore parse failure */ }
      throw new Error(message);
    }

    return res.json() as Promise<T>;
  }

  private buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    return qs ? `?${qs}` : '';
  }

  // ─── Public API ───────────────────────────────────────────────────────

  /** Fetch the authenticated merchant's profile. */
  async getMerchant(): Promise<Merchant> {
    return this.request<Merchant>('/api/merchant/me');
  }

  /** Fetch available payment methods. */
  async getPaymentMethods(): Promise<PaymentMethodInfo[]> {
    return this.request<PaymentMethodInfo[]>('/api/merchant/methods');
  }

  /** Fetch a paginated, filtered transaction list. */
  async getTransactions(filters: TransactionFilters = {}): Promise<TransactionListResponse> {
    const qs = this.buildQueryString({
      status: filters.status,
      method: filters.method,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      page: filters.page,
      limit: filters.limit,
    });
    return this.request<TransactionListResponse>(`/api/merchant/transactions${qs}`);
  }

  /** Fetch aggregate stats (optional endpoint — may not exist on all deployments). */
  async getStats(): Promise<StatsResponse | null> {
    try {
      return await this.request<StatsResponse>('/api/merchant/stats');
    } catch {
      // Stats endpoint is optional; return null when unavailable.
      return null;
    }
  }
}
