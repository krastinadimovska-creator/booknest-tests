// Every text the tests expect from BookNest, in one place.
// If the application changes a message, it is changed here and nowhere else.
// Sources: README "Business rules" and the error messages of the API.

export const API_ERRORS = {
  authRequired: "Authentication required",
  adminRequired: "Admin role required",
  invalidPromo: "Promo code is not valid",
  invalidPostcode: "Postcode must be exactly 4 digits",
} as const;
