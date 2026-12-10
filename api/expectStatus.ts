// Checks the status code of an API response and returns its JSON body.
// When the status is wrong, the report shows what the server answered, not only the number:
//   POST http://localhost:3003/api/orders answered 400: {"error":"Postcode must be exactly 4 digits"}
import { expect, type APIResponse } from "@playwright/test";

export async function expectStatus<T = unknown>(
  response: APIResponse,
  status: number,
): Promise<T> {
  const text = await response.text();
  expect(
    response.status(),
    `${response.url()} answered ${response.status()}: ${text}`,
  ).toBe(status);
  return (text ? JSON.parse(text) : undefined) as T;
}
