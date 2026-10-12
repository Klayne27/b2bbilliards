// Helpers for reading the /public/availability response:
// slots = [{ hour, startAt, tables: ['free' | 'taken' | 'unavailable', ...] }, ...]

export function cellState(slots, tableNo, hour) {
  const row = slots.find((slot) => slot.hour === hour);
  return row?.tables[tableNo - 1] ?? 'unavailable';
}

// How many hours in a row are free on this table starting at startHour, capped at `limit`.
export function maxConsecutiveFree(slots, tableNo, startHour, limit) {
  let count = 0;
  while (count < limit && cellState(slots, tableNo, startHour + count) === 'free') count++;
  return count;
}

// Rows the customer can still act on: drops hours that are past or too soon on every table.
export function bookableRows(slots) {
  return slots.filter((slot) => slot.tables.some((state) => state !== 'unavailable'));
}
