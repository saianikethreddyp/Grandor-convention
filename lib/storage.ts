import { REFERENCE_PREFIX } from "@/config/business";
import type { Draft } from "@/types/booking";
import { normalizeBooking } from "./booking";
import { toISODate } from "./format";
import { SUMMARY_STEP } from "./validation";

/** One draft, kept in this browser's localStorage. Nothing is sent anywhere. */
const DRAFT_KEY = "ccq:draft";

export function loadDraft(): Draft | null {
  let raw: Partial<Draft> | null;
  try {
    raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
  } catch {
    return null;
  }
  if (!raw || typeof raw.reference !== "string" || typeof raw.savedAt !== "string") return null;
  const step = Number.isInteger(raw.step) ? Math.min(Math.max(raw.step!, 0), SUMMARY_STEP) : 0;
  return { reference: raw.reference, savedAt: raw.savedAt, step, booking: normalizeBooking(raw.booking) };
}

/** Returns false when the browser refuses to store (storage full or blocked). */
export function saveDraft(draft: Draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage is blocked, so there is no draft to remove
  }
}

/** For example CCQ-20260115-7K2M. Skips look-alike characters (0/O, 1/I). */
export function createReference() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const random = crypto.getRandomValues(new Uint8Array(4));
  const suffix = Array.from(random, (byte) => alphabet[byte % alphabet.length]).join("");
  return `${REFERENCE_PREFIX}-${toISODate(new Date()).replaceAll("-", "")}-${suffix}`;
}
