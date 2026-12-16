import { Drumstick, Leaf } from "lucide-react";
import { MEAL_TYPES, MENUS } from "@/config/services";
import { formatINR } from "@/lib/format";
import type { LineItem, MealType, MenuId } from "@/types/booking";
import type { SectionProps } from "./MarriageFacilities";
import { NumberField, TextField } from "./ui/Fields";

const MAX_PERSONS = 100000;

/** Four menus, each with a persons box per food type. Blank means not required. */
export function FoodSelection({ value, onChange, errors, lines }: SectionProps<"food"> & { lines: LineItem[] }) {
  const setPersons = (menu: MenuId, meal: MealType, text: string) => {
    const persons = Math.min(Number(text.replace(/\D/g, "")), MAX_PERSONS);
    onChange({ ...value, menus: { ...value.menus, [menu]: { ...value.menus[menu], [meal]: persons } } });
  };

  return (
    <>
      <p className="text-sm text-muted">Enter the number of persons for any food you need. Leave the rest blank.</p>

      <div className="divide-y divide-line rounded-xl border border-line bg-white">
        {MENUS.map((menu) => {
          const Icon = menu.kind === "Vegetarian" ? Leaf : Drumstick;
          const prices = Object.values(menu.prices);
          const samePrice = prices.every((price) => price === prices[0]);
          const total = lines.filter((line) => line.id.startsWith(`${menu.id}-`)).reduce((sum, line) => sum + line.total, 0);
          return (
            <fieldset key={menu.id} className="p-4 sm:p-5">
              <legend className="sr-only">{menu.label}, number of persons</legend>
              <div className="mb-3 flex items-center gap-3">
                <Icon size={18} aria-hidden className={`shrink-0 ${total ? "text-ink" : "text-muted"}`} />
                <div className="sm:flex sm:items-center sm:gap-3">
                  <h3 className="font-medium">{menu.label}</h3>
                  {samePrice && <p className="text-sm text-muted">{formatINR(prices[0])} per person</p>}
                </div>
                {total > 0 && <p className="ml-auto font-medium">{formatINR(total)}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {MEAL_TYPES.map((meal) => {
                  const persons = value.menus[menu.id][meal.id];
                  return (
                    <label key={meal.id} className="block text-sm">
                      {meal.label}
                      {!samePrice && <span className="text-muted"> {formatINR(menu.prices[meal.id])}</span>}
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="Persons"
                        value={persons || ""}
                        onChange={(e) => setPersons(menu.id, meal.id, e.target.value)}
                        className={`mt-1 h-11 w-full rounded-lg border px-3 text-base transition-colors ${persons ? "border-gold bg-gold-wash font-medium" : "border-field bg-white hover:border-ink"}`}
                      />
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="space-y-5 rounded-xl border border-line bg-white p-4 sm:p-5">
        <NumberField
          label="Number of food sessions"
          max={60}
          value={value.sessions}
          onChange={(sessions) => onChange({ ...value, sessions })}
          error={errors.sessions}
          hint="Keep 1 unless the same food is served again, such as on a second day"
        />
        <TextField label="Additional food requirements" multiline value={value.notes} onChange={(notes) => onChange({ ...value, notes })} error={errors.foodNotes} />
      </div>
    </>
  );
}
