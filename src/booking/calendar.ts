// Fixed-date public holidays in Cameroon as [month (0-11), day].
// Religious holidays move every year and are not listed here.
const HOLIDAYS = [
  [0, 1],
  [1, 11],
  [4, 1],
  [4, 20],
  [7, 15],
  [11, 25],
];

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const isShopClosed = (date: Date) =>
  date.getDay() === 1 ||
  HOLIDAYS.some(
    ([month, day]) => date.getMonth() === month && date.getDate() === day,
  );

export const isBookable = (date: Date, today: Date) =>
  startOfDay(date) >= startOfDay(today) && !isShopClosed(date);

// Weeks start on Monday. Cells outside the month are null.
export function monthCells(year: number, month: number): (Date | null)[] {
  const leading = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1)),
  ];
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
