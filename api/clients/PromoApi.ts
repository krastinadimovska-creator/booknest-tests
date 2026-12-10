// Promo code lookup. Public: no login needed.
import type { APIRequestContext, APIResponse } from "@playwright/test";

export class PromoApi {
  constructor(private readonly request: APIRequestContext) {}

  check(code: string): Promise<APIResponse> {
    return this.request.get(`/api/promo/${encodeURIComponent(code)}`);
  }
}
