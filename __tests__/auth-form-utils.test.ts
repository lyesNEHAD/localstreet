import {
  hasAuthFormErrors,
  validateLoginForm,
  validateSignupForm,
} from '@/utils/auth-form';

describe('auth form utilities', () => {
  it('rejects invalid login values', () => {
    const errors = validateLoginForm({
      email: 'bad-email',
      password: 'short',
    });

    expect(errors.email).toBe('Enter a valid email address.');
    expect(errors.password).toBe('Password must contain at least 8 characters.');
    expect(hasAuthFormErrors(errors)).toBe(true);
  });

  it('rejects invalid signup values', () => {
    const errors = validateSignupForm({
      username: '',
      email: 'artist@streetart.com',
      password: 'strongpass',
      confirmPassword: 'different',
    });

    expect(errors.username).toBe('Username is required.');
    expect(errors.confirmPassword).toBe('Passwords do not match.');
  });

  it('accepts valid signup values', () => {
    const errors = validateSignupForm({
      username: 'VandalX',
      email: 'artist@streetart.com',
      password: 'strongpass',
      confirmPassword: 'strongpass',
    });

    expect(hasAuthFormErrors(errors)).toBe(false);
  });
});
