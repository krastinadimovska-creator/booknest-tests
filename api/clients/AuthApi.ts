// Register, log in, log out and "who am I" through the API.
// Like a page object, but for the backend: tests call authApi.login(...) instead of knowing
// the URL, the HTTP method and the body. Methods return the raw APIResponse, so a test can
// still check the status code and the error body (needed for negative tests).
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Credentials, RegisterInput } from "../types";

export class AuthApi {
  // `request` already knows the baseURL from playwright.config.ts, so paths start with "/".
  constructor(private readonly request: APIRequestContext) {}

  register(input: RegisterInput): Promise<APIResponse> {
    return this.request.post("/api/auth/register", { data: input });
  }

  login(credentials: Credentials): Promise<APIResponse> {
    return this.request.post("/api/auth/login", { data: credentials });
  }

  logout(): Promise<APIResponse> {
    return this.request.post("/api/auth/logout");
  }

  me(): Promise<APIResponse> {
    return this.request.get("/api/auth/me");
  }
}
