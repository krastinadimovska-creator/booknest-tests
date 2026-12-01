// Orders of the logged-in user: place, list, open one, cancel.
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { CreateOrderInput } from "../types";

export class OrdersApi {
  constructor(private readonly request: APIRequestContext) {}

  create(input: CreateOrderInput): Promise<APIResponse> {
    return this.request.post("/api/orders", { data: input });
  }

  list(): Promise<APIResponse> {
    return this.request.get("/api/orders");
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/api/orders/${id}`);
  }

  cancel(id: number): Promise<APIResponse> {
    return this.request.post(`/api/orders/${id}/cancel`);
  }
}
