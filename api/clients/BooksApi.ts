// Catalog and book management (create, update, delete need an admin token).
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { CreateBookInput, Genre, UpdateBookInput } from "../types";

// Query parameters of GET /api/books. Playwright adds them to the URL.
export interface BookQuery {
  search?: string;
  genre?: Genre;
  sort?: "title" | "price-asc" | "price-desc" | "rating";
}

export class BooksApi {
  constructor(private readonly request: APIRequestContext) {}

  list(query: BookQuery = {}): Promise<APIResponse> {
    return this.request.get("/api/books", { params: { ...query } });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/api/books/${id}`);
  }

  create(input: CreateBookInput): Promise<APIResponse> {
    return this.request.post("/api/books", { data: input });
  }

  update(id: number, changes: UpdateBookInput): Promise<APIResponse> {
    return this.request.patch(`/api/books/${id}`, { data: changes });
  }

  delete(id: number): Promise<APIResponse> {
    return this.request.delete(`/api/books/${id}`);
  }
}
