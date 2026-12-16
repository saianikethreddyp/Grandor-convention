import type { Booking } from "@/types/booking";

const quantity = () => ({ required: false, quantity: 1 });
const menu = () => ({ breakfast: 0, lunch: 0, dinner: 0, snacks: 0 });

export function createEmptyBooking(): Booking {
  return {
    marriage: {
      decorationRequired: false,
      decoration: null,
      decorationDetails: "",
      stageHeight: null,
      customStageFeet: 5,
      completeStage: false,
      hallAC: null,
      valetParking: false,
      housekeeping: null,
      parkingArea: null,
      customVehicles: 100,
    },
    food: {
      menus: { vegMenu1: menu(), vegMenu2: menu(), nonVegMenu1: menu(), nonVegMenu2: menu() },
      sessions: 1,
      notes: "",
    },
    photography: {
      photographer: { required: false, coverage: null },
      videographer: { required: false, coverage: null },
    },
    makeup: { bride: false, groom: false },
    additional: {
      ledScreens: quantity(),
      djSound: quantity(),
      orchestra: quantity(),
      sannayiMela: { required: false, coverage: null },
      chariot: quantity(),
      dancers: quantity(),
      fogMachine: quantity(),
      coldFire: quantity(),
    },
    guestCount: 0,
    customer: {
      fullName: "",
      mobile: "",
      email: "",
      address: "",
      eventDate: "",
      eventName: "",
      additionalRequirements: "",
    },
  };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function mergeInto(template: unknown, raw: unknown): unknown {
  if (isObject(template)) {
    const source = isObject(raw) ? raw : {};
    return Object.fromEntries(
      Object.entries(template).map(([key, value]) => [key, mergeInto(value, source[key])]),
    );
  }
  if (template === null) return typeof raw === "string" ? raw : null;
  return typeof raw === typeof template ? raw : template;
}

/** Rebuilds a booking read from storage or a backup, filling anything missing or malformed. */
export const normalizeBooking = (raw: unknown) => mergeInto(createEmptyBooking(), raw) as Booking;
