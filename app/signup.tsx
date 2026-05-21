import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AuthScreenShell } from '@/components/AuthScreenShell';
import { AuthField, PrimaryButton, urbanColors, urbanFonts } from '@/components/urban-canvas-ui';
import { getAuthErrorMessage, registerWithEmail } from '@/services/firebases-auth';
import {
  hasAuthFormErrors,
  validateSignupForm,
  type AuthFormErrors,
  type SignupFormValues,
} from '@/utils/auth-form';

const initialValues: SignupFormValues = {
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function SignupScreen() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = (key: keyof SignupFormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    const validationErrors = validateSignupForm(values);
    setErrors(validationErrors);
    setFormError('');

    if (hasAuthFormErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      await registerWithEmail({
        displayName: values.username,
        email: values.email,
        password: values.password,
      });
      router.replace('/(tabs)');
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      title="Create account"
      subtitle="Join the map and start publishing street art from your area.">
      <AuthField
        label="Username"
        icon="person"
        value={values.username}
        onChangeText={(value) => updateValue('username', value)}
        placeholder="Graffiti Guru"
        testID="signup-username"
      />
      {errors.username ? <Text style={styles.error}>{errors.username}</Text> : null}
      <AuthField
        label="Email"
        icon="email"
        value={values.email}
        onChangeText={(value) => updateValue('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="artist@streetart.com"
        testID="signup-email"
      />
      {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}
      <AuthField
        label="Password"
        icon="lock"
        value={values.password}
        onChangeText={(value) => updateValue('password', value)}
        secureTextEntry
        placeholder="********"
        testID="signup-password"
      />
      {errors.password ? <Text style={styles.error}>{errors.password}</Text> : null}
      <AuthField
        label="Confirm password"
        icon="lock-outline"
        value={values.confirmPassword}
        onChangeText={(value) => updateValue('confirmPassword', value)}
        secureTextEntry
        placeholder="********"
        testID="signup-confirm-password"
      />
      {errors.confirmPassword ? <Text style={styles.error}>{errors.confirmPassword}</Text> : null}
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <PrimaryButton
        label={isSubmitting ? 'Creating account' : 'Sign up'}
        icon="person-add"
        onPress={isSubmitting ? undefined : submit}
      />
      {isSubmitting ? <ActivityIndicator color={urbanColors.accent} /> : null}
      <Link href="/login" asChild>
        <Pressable style={styles.footerLink}>
          <Text style={styles.footerText}>Already registered? Log in</Text>
        </Pressable>
      </Link>
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  error: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 12,
    marginTop: -6,
  },
  formError: {
    color: urbanColors.accent,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 13,
    textAlign: 'center',
  },
  footerLink: {
    alignSelf: 'center',
    paddingVertical: 8,
  },
  footerText: {
    color: urbanColors.deepPurple,
    fontFamily: urbanFonts.bodyBold,
    fontSize: 14,
  },
});
