import { describe, expect, it } from "vitest";
import { addStopSchema, reorderStopsSchema } from "./stop";

describe("Stop Schemas", () => {
  it("should validate a valid stop payload", () => {
    const valid = {
      cityId: "city_paris",
      arrivalDate: "2026-06-10",
      departureDate: "2026-06-15",
      order: 1,
    };

    const parsed = addStopSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("should reject stop where arrivalDate is after departureDate", () => {
    const invalid = {
      cityId: "city_paris",
      arrivalDate: "2026-06-16",
      departureDate: "2026-06-10",
    };

    const parsed = addStopSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });

  it("should validate atomic reorder payload", () => {
    const reorderData = {
      items: [
        { id: "stop_1", order: 2 },
        { id: "stop_2", order: 1 },
      ],
    };

    const parsed = reorderStopsSchema.safeParse(reorderData);
    expect(parsed.success).toBe(true);
  });

  it("should reject empty items array for reorder", () => {
    const parsed = reorderStopsSchema.safeParse({ items: [] });
    expect(parsed.success).toBe(false);
  });
});
