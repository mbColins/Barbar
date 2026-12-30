import { getErrors, isEmailOrPhone, isValid } from '../src/auth/validation';

const valid = {
  fullName: 'Jane Doe',
  phone: '6 70 00 00 00',
  email: 'jane@example.com',
  password: 'Barber#2026',
  confirmPassword: 'Barber#2026',
  acceptedTerms: true,
};

test('accepts a complete form', () => {
  expect(isValid(valid)).toBe(true);
});

test.each([
  ['fullName', ' '],
  ['phone', '12ab'],
  ['email', 'jane@example'],
  ['password', 'barber2026'],
  ['confirmPassword', 'Barber#2027'],
  ['acceptedTerms', false],
])('rejects a bad %s', (name, value) => {
  const form = { ...valid, [name]: value };
  expect(getErrors(form)[name as keyof typeof valid]).toBeDefined();
  expect(isValid(form)).toBe(false);
});

test('sign-in accepts an email or a phone number', () => {
  expect(isEmailOrPhone('jane@example.com')).toBe(true);
  expect(isEmailOrPhone('+237 6 70 00 00 00')).toBe(true);
  expect(isEmailOrPhone('jane')).toBe(false);
});
