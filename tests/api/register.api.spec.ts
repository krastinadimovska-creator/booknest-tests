import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { User } from "../../api/types";
import { buildUser } from "../../test-data/factories";

test("G1, G5: a new customer is registered and the password is not returned", async ({
  guestApi,
}) => {
  const newUser = buildUser();

  const response = await guestApi.auth.register(newUser);

  const body = await expectStatus<User>(response, 201);
  expect(body).toEqual({
    id: expect.any(Number),
    name: newUser.name,
    email: newUser.email,
    role: "customer",
  });
  expect(body).not.toHaveProperty("password");
});
