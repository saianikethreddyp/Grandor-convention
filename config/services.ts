import { PRICES } from "./prices";
import type {
  CategoryId,
  CoverageId,
  DecorationId,
  HallACId,
  HousekeepingId,
  MealType,
  MenuId,
  ParkingId,
  QuantityServiceId,
  StageHeightId,
} from "@/types/booking";

/** Service names and options. Prices come from config/prices.ts. */

export interface Option<T extends string> {
  id: T;
  label: string;
  price: number;
  /** Shown after the price, e.g. "per foot" */
  per?: string;
}

const M = PRICES.marriage;
const P = PRICES.photography;
const A = PRICES.additional;

export const CATEGORIES: Record<CategoryId, { title: string; subtotalLabel: string }> = {
  marriage: { title: "Marriage & Convention Facilities", subtotalLabel: "Marriage subtotal" },
  food: { title: "Food & Catering", subtotalLabel: "Food subtotal" },
  photography: { title: "Photography & Videography", subtotalLabel: "Photography subtotal" },
  makeup: { title: "Makeup Artist", subtotalLabel: "Makeup subtotal" },
  additional: { title: "Additional Services", subtotalLabel: "Additional services subtotal" },
};

export const SERVICE_NAMES = {
  decoration: "Photography with Stage Decoration",
  stageHeight: "Stage Height",
  completeStage: "Stage All / Complete Stage Setup",
  hallAC: "Hall AC",
  valetParking: "Valet Parking",
  housekeeping: "Housekeeping",
  parkingArea: "Parking Area",
  photographer: "Photographer",
  videographer: "Videographer",
  bride: "Bride Makeup Artist",
  groom: "Groom Makeup Artist",
  sannayiMela: "Sannayi Mela",
};

export const DECORATIONS: Option<DecorationId>[] = [
  { id: "basic", label: "Basic decoration", price: M.stageDecoration.basic },
  { id: "premium", label: "Premium decoration", price: M.stageDecoration.premium },
  { id: "luxury", label: "Luxury decoration", price: M.stageDecoration.luxury },
  { id: "custom", label: "Custom decoration", price: M.stageDecoration.custom },
];

export const STAGE_HEIGHTS: Option<StageHeightId>[] = [
  { id: "twoFeet", label: "2 Feet", price: M.stageHeight.twoFeet },
  { id: "threeFeet", label: "3 Feet", price: M.stageHeight.threeFeet },
  { id: "fourFeet", label: "4 Feet", price: M.stageHeight.fourFeet },
  { id: "custom", label: "Custom Height", price: M.stageHeight.customPerFoot, per: "per foot" },
];

export const HALL_AC: Option<HallACId>[] = [
  { id: "fullDay", label: "Full Day", price: M.hallAC.fullDay },
  { id: "eventHours", label: "Event Hours", price: M.hallAC.eventHours },
  { id: "notRequired", label: "Not Required", price: 0 },
];

export const HOUSEKEEPING: Option<HousekeepingId>[] = [
  { id: "standard", label: "Standard", price: M.housekeeping.standard },
  { id: "premium", label: "Premium", price: M.housekeeping.premium },
  { id: "notRequired", label: "Not Required", price: 0 },
];

export const PARKING: Option<ParkingId>[] = [
  { id: "standard", label: "Standard", price: M.parkingArea.standard },
  { id: "extended", label: "Extended", price: M.parkingArea.extended },
  { id: "custom", label: "Custom", price: M.parkingArea.customPerVehicle, per: "per vehicle" },
];

export const MEAL_TYPES: { id: MealType; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
];

export interface Menu {
  id: MenuId;
  label: string;
  kind: "Vegetarian" | "Non-vegetarian";
  /** Per person, per session */
  prices: Record<MealType, number>;
}

export const MENUS: Menu[] = [
  { id: "vegMenu1", label: "Veg Menu 1", kind: "Vegetarian", prices: PRICES.food.vegMenu1 },
  { id: "vegMenu2", label: "Veg Menu 2", kind: "Vegetarian", prices: PRICES.food.vegMenu2 },
  { id: "nonVegMenu1", label: "Non-Veg Menu 1", kind: "Non-vegetarian", prices: PRICES.food.nonVegMenu1 },
  { id: "nonVegMenu2", label: "Non-Veg Menu 2", kind: "Non-vegetarian", prices: PRICES.food.nonVegMenu2 },
];

const coverage = (eventDay: number, allEvents: number): Option<CoverageId>[] => [
  { id: "eventDay", label: "Event Day Only", price: eventDay },
  { id: "allEvents", label: "All Events", price: allEvents },
];

export const PHOTOGRAPHER_COVERAGE = coverage(P.photographerEventDay, P.photographerAllEvents);
export const VIDEOGRAPHER_COVERAGE = coverage(P.videographerEventDay, P.videographerAllEvents);
export const SANNAYI_COVERAGE = coverage(A.sannayiMelaEventDay, A.sannayiMelaAllEvents);

export interface QuantityService {
  id: QuantityServiceId;
  name: string;
  price: number;
  quantityLabel: string;
  unit: [singular: string, plural: string];
  max: number;
}

export const QUANTITY_SERVICES: Record<QuantityServiceId, QuantityService> = {
  ledScreens: { id: "ledScreens", name: "LED Screens", price: A.ledScreenPerScreen, quantityLabel: "Number of screens", unit: ["screen", "screens"], max: 50 },
  djSound: { id: "djSound", name: "DJ Sound", price: A.djSoundPerHour, quantityLabel: "Event duration (hours)", unit: ["hour", "hours"], max: 72 },
  orchestra: { id: "orchestra", name: "Orchestra", price: A.orchestraPerHour, quantityLabel: "Event duration (hours)", unit: ["hour", "hours"], max: 72 },
  chariot: { id: "chariot", name: "Chariot with Photos", price: A.chariotPerUnit, quantityLabel: "Number of chariots", unit: ["chariot", "chariots"], max: 20 },
  dancers: { id: "dancers", name: "Dancers", price: A.dancerPerPerson, quantityLabel: "Number of dancers", unit: ["dancer", "dancers"], max: 200 },
  fogMachine: { id: "fogMachine", name: "Fog Machine", price: A.fogMachinePerUnit, quantityLabel: "Quantity", unit: ["machine", "machines"], max: 50 },
  coldFire: { id: "coldFire", name: "Cold Fire", price: A.coldFirePerUnit, quantityLabel: "Quantity", unit: ["unit", "units"], max: 100 },
};
