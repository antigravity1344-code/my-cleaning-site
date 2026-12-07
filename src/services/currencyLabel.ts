/** Localize known currency units without changing amounts or unknown units. */
export function currencyLabel(unit: string | null | undefined): string {
  const value = unit?.trim() ?? '';
  switch (value.toLowerCase()) {
    case '': case 'toman': return 'تومان';
    case 'rial': case 'irr': return 'ریال';
    default: return value;
  }
}
