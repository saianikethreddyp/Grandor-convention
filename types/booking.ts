export type DecorationId = "basic" | "premium" | "luxury" | "custom";
export type StageHeightId = "twoFeet" | "threeFeet" | "fourFeet" | "custom";
export type HallACId = "fullDay" | "eventHours" | "notRequired";
export type HousekeepingId = "standard" | "premium" | "notRequired";
export type ParkingId = "standard" | "extended" | "custom";
export type MealType = "breakfast" | "lunch" | "dinner" | "snacks";
export type MenuId = "vegMenu1" | "vegMenu2" | "nonVegMenu1" | "nonVegMenu2";
export type CoverageId = "eventDay" | "allEvents";
export type QuantityServiceId =
  | "ledScreens"
  | "djSound"
  | "orchestra"
  | "chariot"
  | "dancers"
  | "fogMachine"
  | "coldFire";

export interface CoverageSelection {
  required: boolean;
  coverage: CoverageId | null;
}

export interface QuantitySelection {
  required: boolean;
  quantity: number;
}

/** null means "not answered yet" */
export interface Booking {
  marriage: {
    decorationRequired: boolean;
    decoration: DecorationId | null;
    decorationDetails: string;
    stageHeight: StageHeightId | null;
    customStageFeet: number;
    completeStage: boolean;
    hallAC: HallACId | null;
    valetParking: boolean;
    housekeeping: HousekeepingId | null;
    parkingArea: ParkingId | null;
    customVehicles: number;
  };
  food: {
    /** Number of persons for each food type in each menu; 0 means not required */
    menus: Record<MenuId, Record<MealType, number>>;
    sessions: number;
    notes: string;
  };
  photography: {
    photographer: CoverageSelection;
    videographer: CoverageSelection;
  };
  makeup: {
    bride: boolean;
    groom: boolean;
  };
  additional: Record<QuantityServiceId, QuantitySelection> & {
    sannayiMela: CoverageSelection;
  };
  /** Shared by "People Count" (step 5) and "Expected Guest Count" (step 6) */
  guestCount: number;
  customer: {
    fullName: string;
    mobile: string;
    email: string;
    address: string;
    /** yyyy-mm-dd */
    eventDate: string;
    eventName: string;
    additionalRequirements: string;
  };
}

export type CategoryId = "marriage" | "food" | "photography" | "makeup" | "additional";

export interface LineItem {
  id: string;
  service: string;
  option: string;
  quantity: number;
  quantityLabel: string;
  unitPrice: number;
  total: number;
}

export interface QuotationCategory {
  id: CategoryId;
  title: string;
  subtotalLabel: string;
  lines: LineItem[];
  subtotal: number;
}

export interface Adjustment {
  label: string;
  amount: number;
}

export interface Quotation {
  categories: QuotationCategory[];
  subtotal: number;
  discount: Adjustment | null;
  taxes: Adjustment[];
  grandTotal: number;
}

export interface Draft {
  savedAt: string;
  reference: string;
  step: number;
  booking: Booking;
}
