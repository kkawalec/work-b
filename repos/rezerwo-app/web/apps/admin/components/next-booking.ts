import type { Booking } from "@rezerwo/api-client";

/** The room's earliest confirmed booking that has not ended by `now`; an ongoing meeting counts. */
export function nextBooking(bookings: Booking[], roomId: string, now: number): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && Date.parse(booking.endsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
}
