// Invalid registrations for the data-driven test (README, "Business rules": registration).
// Each case breaks exactly one rule; the rest of the data comes from buildUser() and is valid.
import type { RegisterInput } from "../api/types";
import { REGISTRATION_ERRORS } from "./messages";

export interface InvalidRegistration {
  title: string;
  data: Partial<RegisterInput>;
  error: string;
}

export const invalidRegistrations: InvalidRegistration[] = [
  {
    title: "a one-letter name",
    data: { name: "A" },
    error: REGISTRATION_ERRORS.nameTooShort,
  },
  {
    title: "an email without @",
    data: { email: "not-an-email" },
    error: REGISTRATION_ERRORS.invalidEmail,
  },
  {
    title: "a 7-character password (one below the minimum of 8)",
    data: { password: "abcdef1" },
    error: REGISTRATION_ERRORS.weakPassword,
  },
  {
    title: "a password without a number",
    data: { password: "longpassword" },
    error: REGISTRATION_ERRORS.weakPassword,
  },
];
