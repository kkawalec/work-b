import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBooking } from "../components/next-booking";

const now = Date.parse("2026-12-17T09:00:00Z");
function booking(id: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status: "confirmed", ...overrides };
}
const tomorrow = booking("tomorrow", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
const later = booking("later", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z");

describe("nextBooking", () => {
  it("picks the earliest start regardless of order and leaves the input unchanged", () => {
    const input = [later, tomorrow];
    expect(nextBooking(input, "1", now)?.id).toBe("tomorrow");
    expect(input).toEqual([later, tomorrow]);
  });

  it("prefers an ongoing meeting", () => {
    const ongoing = booking("ongoing", "2026-12-17T08:30:00Z", "2026-12-17T09:30:00Z");
    expect(nextBooking([tomorrow, ongoing], "1", now)?.id).toBe("ongoing");
  });

  it("treats a meeting ending now as finished and one starting now as next", () => {
    const ending = booking("ending", "2026-12-17T08:00:00Z", "2026-12-17T09:00:00Z");
    const starting = booking("starting", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z");
    expect(nextBooking([ending], "1", now)).toBeUndefined();
    expect(nextBooking([ending, starting], "1", now)?.id).toBe("starting");
  });

  it("skips cancelled bookings and other rooms", () => {
    const cancelled = { ...tomorrow, status: "cancelled" as const };
    const otherRoom = { ...tomorrow, roomId: "2" };
    expect(nextBooking([cancelled, otherRoom, later], "1", now)?.id).toBe("later");
    expect(nextBooking([cancelled, otherRoom], "1", now)).toBeUndefined();
    expect(nextBooking([], "1", now)).toBeUndefined();
  });

  it("compares instants, not their text", () => {
    // As text "10:30+02:00" sorts after "09:00Z", but it is the earlier instant (08:30Z).
    const offset = booking("offset", "2026-12-18T10:30:00+02:00", "2026-12-18T11:00:00+02:00");
    expect(nextBooking([tomorrow, offset], "1", now)?.id).toBe("offset");
  });
});
