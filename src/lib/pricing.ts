export function calculateLineTotalNaira(unitPriceNaira: number, quantity: number) {
  if (!Number.isSafeInteger(unitPriceNaira) || unitPriceNaira <= 0) throw new Error("A valid service price is required.");
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10000) throw new Error("Enter a quantity greater than zero.");
  return Math.round(unitPriceNaira * quantity);
}

export function quantityNeedsWholeNumber(unit: string) {
  return !/kg|kilogram|weight/i.test(unit);
}
