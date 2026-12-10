// Business rules from the course README ("Business rules"). All amounts are in euro (EUR).
// Used where a number in a test *means* a rule, for example "the shipping fee".
// Expected totals are still written out by hand in the tests, so a wrong rule in the app is caught.

export const SHIPPING_FEE = 4.99; // EUR
export const FREE_SHIPPING_FROM = 50; // EUR, applies to the subtotal minus the discount
export const MIN_QUANTITY = 1; // copies of one book in the cart
export const MAX_QUANTITY = 10; // copies of one book in the cart
export const PROMO_PERCENT = { WELCOME10: 10, BOOKWORM20: 20 } as const;
