import { describe, expect, it } from "vitest";
import {
  loginInputSchema,
  signupInputSchema,
  updateProfileInputSchema,
} from "./auth";

describe("Auth Schemas", () => {
  it("should validate signup payload with strong password", () => {
    const signup = {
      name: "Alice Traveler",
      email: "alice@example.com",
      password: "strongPassword123!",
      language: "en",
    };

    const parsed = signupInputSchema.safeParse(signup);
    expect(parsed.success).toBe(true);
  });

  it("should reject short passwords under 8 characters", () => {
    const signup = {
      name: "Bob",
      email: "bob@example.com",
      password: "123",
    };

    const parsed = signupInputSchema.safeParse(signup);
    expect(parsed.success).toBe(false);
  });

  it("should validate login payload", () => {
    const login = {
      email: "user@example.com",
      password: "validPassword123",
      rememberMe: true,
    };

    const parsed = loginInputSchema.safeParse(login);
    expect(parsed.success).toBe(true);
  });

  it("should validate profile update with email and language", () => {
    const update = {
      name: "New Name",
      email: "newemail@example.com",
      language: "fr",
      photoUrl: "https://example.com/photo.jpg",
    };

    const parsed = updateProfileInputSchema.safeParse(update);
    expect(parsed.success).toBe(true);
  });
});
