import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { User } from "../../api/types";
import { buildUser } from "../../test-data/factories";

test.describe("A2, G1, G5: registration through the API", () => {
  test("a new customer is created and the password is not returned", async ({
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

  test("the shortest valid name (2 letters) and password (8 characters with a number) are accepted", async ({
    guestApi,
  }) => {
    const newUser = buildUser({ name: "Al", password: "abcdefg1" });

    const response = await guestApi.auth.register(newUser);

    const body = await expectStatus<User>(response, 201);
    expect(body.name).toBe(newUser.name);
  });
});
