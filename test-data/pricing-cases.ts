// Price rules for the data-driven pricing test (README, "Business rules": pricing and promo codes).
// Shipping is €4.99 and free when the subtotal minus the discount is €50.00 or more.
// Every expected number is worked out by hand from those rules, not read from the app.
import type { PriceSummary } from "../api/types";

export interface PricingCase {
  title: string;
  price: number; // EUR, price of one copy of the test book
  quantity: number;
  promo?: string;
  expected: PriceSummary; // EUR, worked out by hand
}

export const pricingCases: PricingCase[] = [
  {
    title: "exactly €50.00 gets free shipping",
    price: 25,
    quantity: 2,
    expected: {
      subtotal: 50,
      discountPercent: 0,
      discount: 0,
      shipping: 0,
      total: 50,
    },
  },
  {
    title: "€49.99 pays €4.99 shipping",
    price: 49.99,
    quantity: 1,
    expected: {
      subtotal: 49.99,
      discountPercent: 0,
      discount: 0,
      shipping: 4.99,
      total: 54.98,
    },
  },
  {
    title: "€50.00 with WELCOME10 drops to €45.00, so shipping is charged",
    price: 25,
    quantity: 2,
    promo: "WELCOME10",
    expected: {
      subtotal: 50,
      discountPercent: 10,
      discount: 5,
      shipping: 4.99,
      total: 49.99,
    },
  },
  {
    title: "lower-case bookworm20 on €75.00 leaves €60.00 with free shipping",
    price: 25,
    quantity: 3,
    promo: "bookworm20",
    expected: {
      subtotal: 75,
      discountPercent: 20,
      discount: 15,
      shipping: 0,
      total: 60,
    },
  },
  {
    title:
      "10% of €55.55 is rounded to €5.56; €49.99 is left, so shipping is charged",
    price: 55.55,
    quantity: 1,
    promo: "WELCOME10",
    expected: {
      subtotal: 55.55,
      discountPercent: 10,
      discount: 5.56,
      shipping: 4.99,
      total: 54.98,
    },
  },
];
