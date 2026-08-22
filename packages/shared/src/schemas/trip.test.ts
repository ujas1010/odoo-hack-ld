import { describe, expect, it } from "vitest";
import { createTripSchema, updateTripSchema } from "./trip";

describe("Trip Schemas", () => {
  it("should validate a valid trip creation payload", () => {
    const valid = {
      name: "Summer in Japan",
      description: "Visiting Tokyo and Kyoto",
      startDate: "2026-07-01",
      endDate: "2026-07-15",
      visibility: "private",
    };

    const parsed = createTripSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("should reject a trip where startDate is after endDate", () => {
    const invalid = {
      name: "Invalid Trip",
      startDate: "2026-07-20",
      endDate: "2026-07-10",
    };

    const parsed = createTripSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });

  it("should validate trip update payload with partial dates", () => {
    const updatePayload = {
      name: "Updated Trip Name",
      description: "New description",
    };

    const parsed = updateTripSchema.safeParse(updatePayload);
    expect(parsed.success).toBe(true);
  });
});
