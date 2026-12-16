import type { Booking } from "@/types/booking";
import { QUANTITY_SERVICES } from "@/config/services";
import { toISODate } from "./format";

export type Errors = Record<string, string>;

export const STEPS = [
  { id: "marriage", title: "Marriage & Convention Facilities", short: "Marriage" },
  { id: "food", title: "Food & Catering", short: "Food" },
  { id: "photography", title: "Photography & Videography", short: "Photo & Video" },
  { id: "makeup", title: "Makeup Artist", short: "Makeup" },
  { id: "additional", title: "Extra Information & Additional Services", short: "Extras" },
  { id: "customer", title: "Customer Information", short: "Customer" },
  { id: "summary", title: "Final Price Summary", short: "Summary" },
] as const;

export const SUMMARY_STEP = STEPS.length - 1;

/** Characters the PDF font cannot print (Telugu, Hindi, emoji and so on) */
const UNPRINTABLE = /[^\n\r\t -ɏ–—‘’“”•…₹]/;
const ENGLISH_ONLY = "Use English letters and numbers only; the PDF cannot print other characters";

/** "+91 98765 43210" or "098765 43210" -> "9876543210" */
export const cleanMobile = (value: string) =>
  value.replace(/[\s()-]/g, "").replace(/^(?:\+?91(?=\d{10}$)|0(?=\d{10}$))/, "");

type Validator = (booking: Booking) => Errors;

const marriage: Validator = ({ marriage: m }) => {
  const errors: Errors = {};
  if (m.decorationRequired && !m.decoration) errors.decoration = "Choose a decoration, or mark it as not required";
  if (m.decorationRequired && m.decoration === "custom") {
    if (!m.decorationDetails.trim()) errors.decorationDetails = "Describe the custom decoration";
    else if (UNPRINTABLE.test(m.decorationDetails)) errors.decorationDetails = ENGLISH_ONLY;
  }
  if (!m.stageHeight) errors.stageHeight = "Choose a stage height";
  if (m.stageHeight === "custom" && m.customStageFeet < 1) errors.customStageFeet = "Enter the height in feet";
  if (!m.hallAC) errors.hallAC = "Choose an AC option";
  if (!m.housekeeping) errors.housekeeping = "Choose a housekeeping option";
  if (!m.parkingArea) errors.parkingArea = "Choose a parking option";
  if (m.parkingArea === "custom" && m.customVehicles < 1) errors.customVehicles = "Enter the number of vehicles";
  return errors;
};

const food: Validator = ({ food: f }) => {
  const errors: Errors = {};
  if (f.sessions < 1) errors.sessions = "Enter at least 1";
  if (UNPRINTABLE.test(f.notes)) errors.foodNotes = ENGLISH_ONLY;
  return errors;
};

const photography: Validator = ({ photography: p }) => {
  const errors: Errors = {};
  if (p.photographer.required && !p.photographer.coverage) errors.photographer = "Choose the photographer's coverage";
  if (p.videographer.required && !p.videographer.coverage) errors.videographer = "Choose the videographer's coverage";
  return errors;
};

const additional: Validator = ({ additional: a }) => {
  const errors: Errors = {};
  for (const { id } of Object.values(QUANTITY_SERVICES)) {
    if (a[id].required && a[id].quantity < 1) errors[id] = "Enter at least 1, or mark it as not required";
  }
  if (a.sannayiMela.required && !a.sannayiMela.coverage) errors.sannayiMela = "Choose the Sannayi Mela coverage";
  return errors;
};

const customer: Validator = ({ customer: c, guestCount }) => {
  const errors: Errors = {};
  const text = (key: "fullName" | "address" | "eventName", message: string) => {
    if (!c[key].trim()) errors[key] = message;
    else if (UNPRINTABLE.test(c[key])) errors[key] = ENGLISH_ONLY;
  };
  text("fullName", "Enter the customer's full name");
  text("address", "Enter the customer's address");
  text("eventName", "Enter the event name, such as Wedding or Reception");

  if (!/^[6-9]\d{9}$/.test(cleanMobile(c.mobile))) errors.mobile = "Enter a valid 10-digit mobile number";
  if (c.email.trim() && !/^[\w.%+-]+@[\w-]+(\.[\w-]+)+$/.test(c.email.trim())) errors.email = "Enter a valid email address";
  if (!c.eventDate) errors.eventDate = "Choose the event date";
  else if (c.eventDate < toISODate(new Date())) errors.eventDate = "The event date cannot be in the past";
  if (guestCount < 1) errors.guestCount = "Enter the expected number of guests";
  if (UNPRINTABLE.test(c.additionalRequirements)) errors.additionalRequirements = ENGLISH_ONLY;
  return errors;
};

const VALIDATORS: Validator[] = [marriage, food, photography, () => ({}), additional, customer, () => ({})];

export const validateStep = (step: number, booking: Booking): Errors => VALIDATORS[step](booking);
