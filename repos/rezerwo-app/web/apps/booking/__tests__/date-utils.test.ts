import { describe, expect, it } from "vitest";
import { formatBookingRange, formatBookingTerm, formatBookingTime, toOfficeDate } from "@rezerwo/date-utils";
describe("booking date utilities", () => {
  it("formats a booking time and range", () => {
    expect(formatBookingTime("2026-01-15T13:00:00.000Z")).toMatch(/13:00|14:00/);
    expect(formatBookingRange("2026-01-15T13:00:00.000Z", "2026-01-15T14:30:00.000Z")).toMatch(/13:00|14:00/);
  });
  it("converts a timestamp to the office calendar date", () => { expect(toOfficeDate("2026-01-15T23:30:00.000Z", "Europe/Warsaw")).toBe("2026-01-16"); });
  it("formats the day and hours in the office time zone", () => {
    expect(formatBookingTerm("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
    expect(formatBookingTerm("2026-12-18T09:00:00+00:00", "2026-12-18T10:00:00+00:00", "Europe/Lisbon")).toBe("18 gru, 09:00–10:00");
    expect(formatBookingTerm("2026-07-01T08:00:00Z", "2026-07-01T09:00:00Z", "Europe/Warsaw")).toBe("1 lip, 10:00–11:00");
    expect(formatBookingTerm("2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw")).toBe("19 gru, 00:30–01:30");
  });
});
