// Amounts are whole pesos. 1500 -> "₱1,500"
export function peso(amount) {
  return `₱${Number(amount).toLocaleString('en-PH')}`;
}
