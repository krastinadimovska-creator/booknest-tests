import { test, expect } from "../../fixtures/test";
import { AuthApi } from "../../api/clients/AuthApi";
import type { LoginResponse } from "../../api/types";
import { CUSTOMER } from "../../test-data/users";

test("G1, G5: login returns a token and the user without the password", async ({
  request,
}) => {
  const authApi = new AuthApi(request);

  const response = await authApi.login(CUSTOMER);

  expect(response.status()).toBe(200);
  const body = (await response.json()) as LoginResponse;
  expect(body.token).toEqual(expect.any(String));
  expect(body.user).toEqual({
    id: expect.any(Number),
    name: CUSTOMER.name,
    email: CUSTOMER.email,
    role: "customer",
  });
  expect(body.user).not.toHaveProperty("password");
});
