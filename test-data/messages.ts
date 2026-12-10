import { MAX_QUANTITY, MIN_QUANTITY } from "./business-rules";

// Every text the tests expect from BookNest, in one place.
// If the application changes a message, it is changed here and nowhere else.
// Sources: README "Business rules", the API error messages and the pages in app/public.

export const API_ERRORS = {
  authRequired: "Authentication required",
  adminRequired: "Admin role required",
  invalidPromo: "Promo code is not valid",
  invalidPostcode: "Postcode must be exactly 4 digits",
  outOfStock: (title: string) => `"${title}" is out of stock`,
  invalidQuantity: `Quantity must be a whole number from ${MIN_QUANTITY} to ${MAX_QUANTITY}`,
} as const;

// Shown by the API and, word for word, on the registration page.
export const REGISTRATION_ERRORS = {
  nameTooShort: "Name must be at least 2 characters",
  invalidEmail: "Email is not valid",
  weakPassword: "Password must be at least 8 characters and contain a number",
  emailTaken: "Email is already registered",
} as const;

export const UI_TEXTS = {
  accountCreated: "Account created. You can log in now.",
  greeting: (name: string) => `Hello, ${name}`,
  booksFound: (count: number) =>
    count === 1 ? "1 book found" : `${count} books found`,
  cartHeading: "Your cart",
  cartUpdated: "Cart updated",
  freeShipping: "FREE",
  promoApplied: (code: string, percent: number) =>
    `Promo code ${code} applied: ${percent}% off`,
  orderPlaced: "Thank you! Your order has been placed.",
  // The app shows money as "€" + two decimals (formatPrice in app/public/app.js).
  price: (amount: number) => `€${amount.toFixed(2)}`,
} as const;
