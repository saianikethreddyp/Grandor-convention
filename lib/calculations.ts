import { DISCOUNT, PRICES, TAXES, type DiscountConfig, type TaxConfig } from "@/config/prices";
import {
  CATEGORIES,
  DECORATIONS,
  HALL_AC,
  HOUSEKEEPING,
  MEAL_TYPES,
  MENUS,
  PARKING,
  PHOTOGRAPHER_COVERAGE,
  QUANTITY_SERVICES,
  SANNAYI_COVERAGE,
  SERVICE_NAMES,
  STAGE_HEIGHTS,
  VIDEOGRAPHER_COVERAGE,
  type Option,
} from "@/config/services";
import type {
  Booking,
  CategoryId,
  CoverageSelection,
  LineItem,
  Quotation,
  QuotationCategory,
} from "@/types/booking";
import { formatNumber } from "./format";

/** Whole, non-negative quantity. Anything else counts as zero. */
const toQuantity = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0);

const countLabel = (quantity: number, [singular, plural]: [string, string]) =>
  `${formatNumber(quantity)} ${quantity === 1 ? singular : plural}`;

function line(
  id: string,
  service: string,
  option: string,
  unitPrice: number,
  quantity = 1,
  quantityLabel = String(quantity),
): LineItem[] {
  if (quantity <= 0) return [];
  return [{ id, service, option, quantity, quantityLabel, unitPrice, total: quantity * unitPrice }];
}

const find = <T extends string>(options: Option<T>[], id: T | null) =>
  options.find((option) => option.id === id);

function marriageLines({ marriage }: Booking): LineItem[] {
  const lines: LineItem[] = [];

  const decoration = marriage.decorationRequired && find(DECORATIONS, marriage.decoration);
  if (decoration) {
    const details = decoration.id === "custom" ? marriage.decorationDetails.trim() : "";
    const label = details ? `${decoration.label}: ${details}` : decoration.label;
    lines.push(...line("decoration", SERVICE_NAMES.decoration, label, decoration.price));
  }

  const height = find(STAGE_HEIGHTS, marriage.stageHeight);
  if (height?.id === "custom") {
    const feet = toQuantity(marriage.customStageFeet);
    lines.push(
      ...line("stageHeight", SERVICE_NAMES.stageHeight, height.label, height.price, feet, countLabel(feet, ["foot", "feet"])),
    );
  } else if (height) {
    lines.push(...line("stageHeight", SERVICE_NAMES.stageHeight, height.label, height.price));
  }

  if (marriage.completeStage) {
    lines.push(
      ...line("completeStage", SERVICE_NAMES.completeStage, "Complete stage arrangement", PRICES.marriage.completeStageSetup),
    );
  }

  const ac = find(HALL_AC, marriage.hallAC);
  if (ac && ac.id !== "notRequired") lines.push(...line("hallAC", SERVICE_NAMES.hallAC, ac.label, ac.price));

  if (marriage.valetParking) {
    lines.push(...line("valetParking", SERVICE_NAMES.valetParking, "Required", PRICES.marriage.valetParking));
  }

  const housekeeping = find(HOUSEKEEPING, marriage.housekeeping);
  if (housekeeping && housekeeping.id !== "notRequired") {
    lines.push(...line("housekeeping", SERVICE_NAMES.housekeeping, housekeeping.label, housekeeping.price));
  }

  const parking = find(PARKING, marriage.parkingArea);
  if (parking?.id === "custom") {
    const vehicles = toQuantity(marriage.customVehicles);
    lines.push(
      ...line("parkingArea", SERVICE_NAMES.parkingArea, parking.label, parking.price, vehicles, countLabel(vehicles, ["vehicle", "vehicles"])),
    );
  } else if (parking) {
    lines.push(...line("parkingArea", SERVICE_NAMES.parkingArea, parking.label, parking.price));
  }

  return lines;
}

/** Persons x price x sessions, separately for each food type in each menu */
function foodLines({ food }: Booking): LineItem[] {
  const sessions = toQuantity(food.sessions);
  return MENUS.flatMap((menu) =>
    MEAL_TYPES.flatMap((meal) => {
      const persons = toQuantity(food.menus[menu.id][meal.id]);
      return line(
        `${menu.id}-${meal.id}`,
        `${menu.label}: ${meal.label}`,
        menu.kind,
        menu.prices[meal.id],
        persons * sessions,
        countLabel(persons, ["person", "persons"]) + (sessions > 1 ? ` × ${sessions} sessions` : ""),
      );
    }),
  );
}

function coverageLine(id: string, service: string, options: Option<"eventDay" | "allEvents">[], selection: CoverageSelection) {
  const option = selection.required && find(options, selection.coverage);
  return option ? line(id, service, option.label, option.price) : [];
}

const photographyLines = ({ photography }: Booking): LineItem[] => [
  ...coverageLine("photographer", SERVICE_NAMES.photographer, PHOTOGRAPHER_COVERAGE, photography.photographer),
  ...coverageLine("videographer", SERVICE_NAMES.videographer, VIDEOGRAPHER_COVERAGE, photography.videographer),
];

const makeupLines = ({ makeup }: Booking): LineItem[] => [
  ...(makeup.bride ? line("bride", SERVICE_NAMES.bride, "Required", PRICES.makeup.bride) : []),
  ...(makeup.groom ? line("groom", SERVICE_NAMES.groom, "Required", PRICES.makeup.groom) : []),
];

function additionalLines({ additional }: Booking): LineItem[] {
  const quantityLine = (id: keyof typeof QUANTITY_SERVICES) => {
    const { required, quantity } = additional[id];
    if (!required) return [];
    const service = QUANTITY_SERVICES[id];
    const count = toQuantity(quantity);
    return line(id, service.name, `Charged per ${service.unit[0]}`, service.price, count, countLabel(count, service.unit));
  };

  return [
    ...quantityLine("ledScreens"),
    ...quantityLine("djSound"),
    ...quantityLine("orchestra"),
    ...coverageLine("sannayiMela", SERVICE_NAMES.sannayiMela, SANNAYI_COVERAGE, additional.sannayiMela),
    ...quantityLine("chariot"),
    ...quantityLine("dancers"),
    ...quantityLine("fogMachine"),
    ...quantityLine("coldFire"),
  ];
}

const LINE_BUILDERS: Record<CategoryId, (booking: Booking) => LineItem[]> = {
  marriage: marriageLines,
  food: foodLines,
  photography: photographyLines,
  makeup: makeupLines,
  additional: additionalLines,
};

export function buildQuotation(
  booking: Booking,
  discountConfig: DiscountConfig = DISCOUNT,
  taxConfig: TaxConfig[] = TAXES,
): Quotation {
  const categories: QuotationCategory[] = (Object.keys(LINE_BUILDERS) as CategoryId[]).map((id) => {
    const lines = LINE_BUILDERS[id](booking);
    return { id, ...CATEGORIES[id], lines, subtotal: lines.reduce((sum, item) => sum + item.total, 0) };
  });
  const subtotal = categories.reduce((sum, category) => sum + category.subtotal, 0);

  let discount: Quotation["discount"] = null;
  if (discountConfig.enabled && discountConfig.value > 0) {
    const percentage = discountConfig.type === "percentage";
    const raw = percentage ? Math.round((subtotal * discountConfig.value) / 100) : discountConfig.value;
    discount = {
      label: percentage ? `${discountConfig.label} (${discountConfig.value}%)` : discountConfig.label,
      amount: Math.min(raw, subtotal),
    };
  }

  const taxable = subtotal - (discount?.amount ?? 0);
  const taxes = taxConfig
    .filter((tax) => tax.rate > 0)
    .map((tax) => ({ label: `${tax.label} (${tax.rate}%)`, amount: Math.round((taxable * tax.rate) / 100) }));

  return {
    categories,
    subtotal,
    discount,
    taxes,
    grandTotal: taxable + taxes.reduce((sum, tax) => sum + tax.amount, 0),
  };
}
