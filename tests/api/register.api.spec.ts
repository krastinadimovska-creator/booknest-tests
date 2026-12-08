import { test, expect } from "../../fixtures/test";
import { AuthApi } from "../../api/clients/AuthApi";
import type { User } from "../../api/types";
import { buildUser } from "../../test-data/factories";

test("G1, G5: a new customer is registered and the password is not returned", async ({
  request,
}) => {
  const authApi = new AuthApi(request);
  const newUser = buildUser();

  const response = await authApi.register(newUser);

  expect(response.status()).toBe(201);
  const body = (await response.json()) as User;
  expect(body).toEqual({
    id: expect.any(Number),
    name: newUser.name,
    email: newUser.email,
    role: "customer",
  });
  expect(body).not.toHaveProperty("password");
});
