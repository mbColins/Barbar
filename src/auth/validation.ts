export type RegistrationForm = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: '1 uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: '1 number', test: (p: string) => /\d/.test(p) },
  {
    label: '1 special character',
    test: (p: string) => /[^A-Za-z0-9\s]/.test(p),
  },
];

export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isPhone = (value: string) =>
  /^\+?\d{6,14}$/.test(value.replace(/\s/g, ''));

export const isEmailOrPhone = (value: string) =>
  isEmail(value) || isPhone(value);

export function getErrors(form: RegistrationForm) {
  const digits = form.phone.replace(/\s/g, '');

  return {
    fullName:
      form.fullName.trim().length < 2 ? 'Enter your full name' : undefined,
    phone: /^\d{6,14}$/.test(digits) ? undefined : 'Enter a valid phone number',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
      ? undefined
      : 'Enter a valid email address',
    password: PASSWORD_RULES.every(rule => rule.test(form.password))
      ? undefined
      : 'Password does not meet all the rules',
    confirmPassword:
      form.confirmPassword === form.password
        ? undefined
        : 'Passwords do not match',
    acceptedTerms: form.acceptedTerms ? undefined : 'Accept the terms',
  };
}

export const isValid = (form: RegistrationForm) =>
  Object.values(getErrors(form)).every(error => error === undefined);

// MM/DD/YYYY, a real calendar day in the past.
export function isBirthDate(value: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    return false;
  }
  const [, month, day, year] = match.map(Number);
  const date = new Date(year, month - 1, day);
  return (
    year >= 1900 &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date < new Date()
  );
}
