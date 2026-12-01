// Demo accounts that BookNest creates on every start (see app/server.mjs).
// Tests that change data create their own users instead (factories.ts, step 5).

export const ADMIN = {
  name: "Admin",
  email: "admin@booknest.test",
  password: "Admin123!",
};

export const CUSTOMER = {
  name: "Maria Petrova",
  email: "customer@booknest.test",
  password: "Customer123!",
};
