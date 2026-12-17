import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getBookings, getRooms, type Booking, type Room } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

vi.mock("@rezerwo/api-client", async (importOriginal) => ({
  ...await importOriginal<typeof import("@rezerwo/api-client")>(),
  getRooms: vi.fn(),
  getBookings: vi.fn(),
}));

function room(id: string, name: string, office: string, equipment: string[] | null = ["tablica"]): Room {
  return { id, name, office, capacity: 4, equipment, hourlyRateMinor: 4000, weeklyBookingCount: 0 };
}
function booking(id: string, roomId: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId, roomName: roomId, office: "Warszawa", startsAt, endsAt, title: `Spotkanie ${id}`, attendees: 2, status: "confirmed", ...overrides };
}

async function openPanel() {
  render(<AdminPage />);
  await act(async () => {});
}
function roomsTable() {
  const card = screen.getByRole("heading", { name: "Sale biura" }).closest("section");
  return within(card as HTMLElement).getByRole("table");
}
function cells(name: string) {
  return within(within(roomsTable()).getByRole("row", { name: new RegExp(name) })).getAllByRole("cell").map((cell) => cell.textContent);
}

describe("next booking column", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime("2026-12-17T09:00:00Z");
    vi.mocked(getRooms).mockResolvedValue([
      room("1", "Wisła", "Warszawa"), room("5", "Pilica", "Warszawa", null), room("10", "Nowa", "Warszawa"), room("7", "Tejo", "Lizbona"), room("8", "Douro", "Lizbona"),
    ]);
    vi.mocked(getBookings).mockResolvedValue([
      booking("a", "1", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("b", "1", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("c", "5", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" }),
      // The client does not know the office of rooms added later through the API.
      booking("d", "10", "2026-12-18T13:00:00Z", "2026-12-18T14:00:00Z", { office: "" }),
      booking("e", "7", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", { office: "Lizbona" }),
    ]);
  });
  afterEach(() => vi.useRealTimers());

  it("adds the last column and keeps the others", async () => {
    await openPanel();
    expect(within(roomsTable()).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    expect(cells("Wisła")).toEqual(["Wisła", "4 os.", "40 zł/h", "tablica", "18 gru, 10:00–11:00"]);
    expect(cells("Pilica")).toEqual(["Pilica", "4 os.", "40 zł/h", "brak", "brak"]);
    expect(cells("Nowa")[4]).toBe("18 gru, 14:00–15:00");
  });

  it("shows Lisbon bookings in Lisbon time", async () => {
    await openPanel();
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(cells("Tejo")[4]).toBe("18 gru, 10:00–11:00");
    expect(cells("Douro")[4]).toBe("brak");
  });

  it("keeps the values from the moment the panel was opened", async () => {
    await openPanel();
    vi.setSystemTime("2026-12-18T12:00:00Z");
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(cells("Tejo")[4]).toBe("18 gru, 10:00–11:00");
    fireEvent.click(screen.getByRole("button", { name: "Warszawa" }));
    expect(cells("Wisła")[4]).toBe("18 gru, 10:00–11:00");
  });
});
