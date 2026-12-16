import { describe, expect, it } from "vitest";
import { PRICES } from "@/config/prices";
import { createEmptyBooking, normalizeBooking } from "@/lib/booking";
import { buildQuotation } from "@/lib/calculations";
import { formatDate, formatINR } from "@/lib/format";
import { cleanMobile, validateStep } from "@/lib/validation";

const noDiscount = { enabled: false, label: "", type: "fixed" as const, value: 0 };
const quote = (booking = createEmptyBooking()) => buildQuotation(booking, noDiscount, []);
const category = (id: string, booking = createEmptyBooking()) =>
  quote(booking).categories.find((item) => item.id === id)!;

describe("pricing", () => {
  it("charges nothing for an empty booking", () => {
    expect(quote().grandTotal).toBe(0);
    expect(quote().categories.every((item) => item.lines.length === 0)).toBe(true);
  });

  it("charges food per person for each food type in each menu", () => {
    const b = createEmptyBooking();
    b.food.menus.vegMenu1.breakfast = 100;
    b.food.menus.vegMenu1.lunch = 300;
    b.food.menus.nonVegMenu2.lunch = 200;
    const expected = 100 * PRICES.food.vegMenu1.breakfast + 300 * PRICES.food.vegMenu1.lunch + 200 * PRICES.food.nonVegMenu2.lunch;
    expect(category("food", b).lines.map((item) => item.service)).toEqual([
      "Veg Menu 1: Breakfast",
      "Veg Menu 1: Lunch",
      "Non-Veg Menu 2: Lunch",
    ]);
    expect(category("food", b).subtotal).toBe(expected);
    b.food.sessions = 2;
    expect(category("food", b).subtotal).toBe(expected * 2);
  });

  it("ignores options left behind on services marked not required", () => {
    const b = createEmptyBooking();
    b.marriage.decoration = "luxury";
    b.photography.photographer.coverage = "allEvents";
    b.additional.dancers.quantity = 12;
    b.additional.sannayiMela.coverage = "allEvents";
    b.marriage.hallAC = "notRequired";
    expect(quote(b).grandTotal).toBe(0);
  });

  it("handles quantities, including zero and invalid values", () => {
    const b = createEmptyBooking();
    b.additional.ledScreens = { required: true, quantity: 3 };
    expect(category("additional", b).subtotal).toBe(3 * PRICES.additional.ledScreenPerScreen);
    for (const quantity of [0, -2, NaN]) {
      b.additional.ledScreens.quantity = quantity;
      expect(category("additional", b).lines).toEqual([]);
    }
  });

  it("prices event-day and all-events coverage separately", () => {
    const b = createEmptyBooking();
    b.photography.photographer = { required: true, coverage: "eventDay" };
    b.photography.videographer = { required: true, coverage: "allEvents" };
    expect(category("photography", b).lines.map((item) => item.total)).toEqual([
      PRICES.photography.photographerEventDay,
      PRICES.photography.videographerAllEvents,
    ]);
  });

  it("charges custom height per foot and custom parking per vehicle", () => {
    const b = createEmptyBooking();
    Object.assign(b.marriage, { stageHeight: "custom", customStageFeet: 6, parkingArea: "custom", customVehicles: 80 });
    expect(category("marriage", b).subtotal).toBe(
      6 * PRICES.marriage.stageHeight.customPerFoot + 80 * PRICES.marriage.parkingArea.customPerVehicle,
    );
  });

  it("applies discount first, then taxes", () => {
    const b = createEmptyBooking();
    b.makeup = { bride: true, groom: true };
    const subtotal = PRICES.makeup.bride + PRICES.makeup.groom;
    const q = buildQuotation(b, { enabled: true, label: "Discount", type: "percentage", value: 10 }, [{ label: "GST", rate: 18 }]);
    expect(q.discount?.amount).toBe(subtotal * 0.1);
    expect(q.grandTotal).toBe(Math.round(subtotal * 0.9 * 1.18));
    const capped = buildQuotation(b, { enabled: true, label: "D", type: "fixed", value: 9_999_999 }, []);
    expect(capped.grandTotal).toBe(0);
  });
});

describe("helpers", () => {
  it("formats rupees and dates the Indian way", () => {
    expect(formatINR(125000)).toBe("₹1,25,000");
    expect(formatINR(12345678)).toBe("₹1,23,45,678");
    expect(formatDate("2026-12-05")).toBe("5 Dec 2026");
  });

  it("repairs malformed stored bookings", () => {
    const b = normalizeBooking({ marriage: { stageHeight: 7, hallAC: "bogus" }, guestCount: "many", makeup: null });
    expect(b.marriage.stageHeight).toBeNull();
    expect(b.guestCount).toBe(0);
    expect(quote(b).grandTotal).toBe(0);
  });

  it("accepts common mobile formats and rejects bad customer details", () => {
    expect(cleanMobile("+91 98765 43210")).toBe("9876543210");
    expect(cleanMobile("098765-43210")).toBe("9876543210");
    expect(cleanMobile("9198765432")).toBe("9198765432");
    const b = createEmptyBooking();
    b.customer.fullName = "అనిత";
    expect(Object.keys(validateStep(5, b)).sort()).toEqual(
      ["address", "eventDate", "eventName", "fullName", "guestCount", "mobile"],
    );
  });
});
