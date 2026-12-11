/**
 * Whether a visitor could be quoted this price: a plain amount (no grouping, no sign, no leading zero) within the
 * currency's own decimal places. Shared by the API, which refuses anything else, and the editor, which says so as
 * she types.
 */
export function validPrice(value, currency) {
  if (!/^(0|[1-9]\d{0,10})(\.\d{1,4})?$/.test(value)) return false;
  if (!Intl.supportedValuesOf('currency').includes(currency)) return false;
  const digits = ['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND'].includes(currency)
    ? 3
    : ['CLF', 'UYW'].includes(currency)
      ? 4
      : (new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2);
  return (value.split('.')[1]?.length || 0) <= digits;
}
