// Builds unique test data, so tests running in parallel never use each other's data.
// A test overrides only the fields it cares about:
//   buildUser()                      -> a valid new customer
//   buildBook({ stock: 0 })          -> a valid book that is out of stock
//   buildAddress({ postcode: "12" }) -> an address with an invalid postcode
import { randomUUID } from "node:crypto";
import type {
  CreateBookInput,
  RegisterInput,
  ShippingAddress,
} from "../api/types";

// 8 random characters, for example "3f9a1c2e".
export const uniqueId = (): string => randomUUID().slice(0, 8);

export function buildUser(
  overrides: Partial<RegisterInput> = {},
): RegisterInput {
  const id = uniqueId();
  return {
    name: `Test Customer ${id}`,
    email: `customer-${id}@example.test`,
    password: "Secret123",
    ...overrides,
  };
}

export function buildBook(
  overrides: Partial<CreateBookInput> = {},
): CreateBookInput {
  return {
    title: `Test Book ${uniqueId()}`,
    author: "Test Author",
    genre: "Kids",
    price: 9.99,
    stock: 10,
    description: "Created by a Playwright test",
    ...overrides,
  };
}

export function buildAddress(
  overrides: Partial<ShippingAddress> = {},
): ShippingAddress {
  return {
    fullName: "Test Customer",
    address: "1 Test Street",
    city: "Sofia",
    postcode: "1000",
    ...overrides,
  };
}
