import { test, expect } from "../../fixtures/test";
import { expectStatus } from "../../api/expectStatus";
import type { LoginResponse } from "../../api/types";
import { CUSTOMER } from "../../test-data/users";

test.describe("G1, G5: login through the API", () => {
  test(
    "valid credentials return a token and the user without the password",
    { tag: "@smoke" },
    async ({ guestApi }) => {
      const response = await guestApi.auth.login(CUSTOMER);

      const body = await expectStatus<LoginResponse>(response, 200);
      expect(body.token).toEqual(expect.any(String));
      expect(body.user).toEqual({
        id: expect.any(Number),
        name: CUSTOMER.name,
        email: CUSTOMER.email,
        role: "customer",
      });
      expect(body.user).not.toHaveProperty("password");
    },
  );
});
