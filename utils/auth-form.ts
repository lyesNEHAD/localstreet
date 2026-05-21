export type LoginFormValues = {
  email: string;
  password: string;
};

export type SignupFormValues = LoginFormValues & {
  username: string;
  confirmPassword: string;
};

export type AuthFormErrors = Partial<Record<keyof SignupFormValues, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm(values: LoginFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = 'Email is required.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must contain at least 8 characters.';
  }

  return errors;
}

export function validateSignupForm(values: SignupFormValues): AuthFormErrors {
  const errors = validateLoginForm(values);
  const username = values.username.trim();

  if (!username) {
    errors.username = 'Username is required.';
  } else if (username.length < 2) {
    errors.username = 'Username must contain at least 2 characters.';
  } else if (username.length > 40) {
    errors.username = 'Username must stay under 40 characters.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function hasAuthFormErrors(errors: AuthFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
