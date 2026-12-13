export type PanelCost = { perPanel: number; total: number; kilowatts: number };

const toCents = (value: number) => Math.round(value * 100) / 100;

/** Cost of a set of panels sold by the watt; null until all three numbers are positive. */
export function panelCost(
  wattage: number,
  pricePerWatt: number,
  quantity: number,
): PanelCost | null {
  if (![wattage, pricePerWatt, quantity].every((n) => Number.isFinite(n) && n > 0)) return null;
  return {
    perPanel: toCents(wattage * pricePerWatt),
    total: toCents(wattage * pricePerWatt * quantity),
    kilowatts: toCents((wattage * quantity) / 1000),
  };
}
