// The logged-in user's cart. Used to prepare a cart quickly before a UI test.
import type { APIRequestContext, APIResponse } from "@playwright/test";

export class CartApi {
  constructor(private readonly request: APIRequestContext) {}

  get(promo?: string): Promise<APIResponse> {
    return this.request.get("/api/cart", { params: promo ? { promo } : {} });
  }

  addItem(bookId: number, quantity = 1): Promise<APIResponse> {
    return this.request.post("/api/cart/items", { data: { bookId, quantity } });
  }

  updateItem(bookId: number, quantity: number): Promise<APIResponse> {
    return this.request.patch(`/api/cart/items/${bookId}`, {
      data: { quantity },
    });
  }

  removeItem(bookId: number): Promise<APIResponse> {
    return this.request.delete(`/api/cart/items/${bookId}`);
  }
}
