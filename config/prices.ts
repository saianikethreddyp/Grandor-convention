/**
 * ALL PRICES LIVE HERE. Amounts are in Indian Rupees.
 * These are illustrative figures: replace them with your actual rates.
 * Changing a number here updates the app, the summary and the PDF.
 */
export const PRICES = {
  marriage: {
    stageDecoration: { basic: 20000, premium: 35000, luxury: 50000, custom: 60000 },
    stageHeight: {
      twoFeet: 5000,
      threeFeet: 7500,
      fourFeet: 10000,
      /** Custom height is charged per foot */
      customPerFoot: 3000,
    },
    completeStageSetup: 40000,
    hallAC: { fullDay: 25000, eventHours: 15000 },
    valetParking: 10000,
    housekeeping: { standard: 5000, premium: 10000 },
    parkingArea: {
      standard: 5000,
      extended: 10000,
      /** Custom parking is charged per vehicle */
      customPerVehicle: 50,
    },
  },

  /** Per person, per session. Each food type in each menu has its own price. */
  food: {
    vegMenu1: { breakfast: 250, lunch: 250, dinner: 250, snacks: 250 },
    vegMenu2: { breakfast: 350, lunch: 350, dinner: 350, snacks: 350 },
    nonVegMenu1: { breakfast: 400, lunch: 400, dinner: 400, snacks: 400 },
    nonVegMenu2: { breakfast: 500, lunch: 500, dinner: 500, snacks: 500 },
  },

  photography: {
    photographerEventDay: 20000,
    photographerAllEvents: 50000,
    videographerEventDay: 25000,
    videographerAllEvents: 60000,
  },

  makeup: { bride: 15000, groom: 5000 },

  additional: {
    ledScreenPerScreen: 12000,
    djSoundPerHour: 5000,
    orchestraPerHour: 10000,
    sannayiMelaEventDay: 15000,
    sannayiMelaAllEvents: 35000,
    chariotPerUnit: 25000,
    dancerPerPerson: 3000,
    fogMachinePerUnit: 2500,
    coldFirePerUnit: 1500,
  },
};

export interface DiscountConfig {
  enabled: boolean;
  label: string;
  type: "percentage" | "fixed";
  /** Percent (e.g. 5) or rupees (e.g. 10000), depending on type */
  value: number;
}

export interface TaxConfig {
  label: string;
  /** Percent, applied after discount */
  rate: number;
}

/** Set enabled to true to apply a discount to every quotation. */
export const DISCOUNT: DiscountConfig = {
  enabled: false,
  label: "Discount",
  type: "percentage",
  value: 5,
};

/** Add entries to charge tax, e.g. [{ label: "CGST", rate: 9 }, { label: "SGST", rate: 9 }] */
export const TAXES: TaxConfig[] = [];
