import { isBookable, monthCells } from '../src/booking/calendar';

const today = new Date(2026, 11, 30, 15, 0);

test('December 2026 starts on a Tuesday', () => {
  const cells = monthCells(2026, 11);
  expect(cells[0]).toBeNull();
  expect(cells[1]?.getDate()).toBe(1);
  expect(cells.length % 7).toBe(0);
});

test.each([
  ['today', new Date(2026, 11, 30), true],
  ['a past day', new Date(2026, 11, 29), false],
  ['a Monday', new Date(2027, 0, 4), false],
  ['New Year', new Date(2027, 0, 1), false],
  ['a normal Saturday', new Date(2027, 0, 2), true],
])('%s', (_, date, expected) => {
  expect(isBookable(date, today)).toBe(expected);
});
