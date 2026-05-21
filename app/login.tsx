import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { AuthScreenShell } from '@/components/AuthScreenShell';
import { AuthField, PrimaryButton, urbanColors, urbanFonts } from '@/components/urban-canvas-ui';
import { getAuthErrorMessage, signInWithEmail } from '@/services/firebases-auth';
import {
  hasAuthFormErrors,
  validateLoginForm,
  type AuthFormErrors,
  type LoginFormValues,
} from '@/utils/auth-form';

const initialValues: LoginFormValues = {
  email: '',
  password: '',
};

export default function LoginScreen() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateValue = (key: keyof LoginFormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    const validationErrors = validateLoginForm(values);
    setErrors(validationErrors);
    setFormError('');

    if (hasAuthFormErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);

    try {
      await signInWithEmail(values.email, values.password);
      router.replace('/(tabs)');
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenShell
      title="Welcome back"
      subtitle="Sign in to publish and manage your street art discoveries.">
      <AuthField
        label="Email"
        icon="email"
        value={values.email}
        onChangeText={(value) => updateValue('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="artist@streetart.com"
        testID="login-email"
      />
      {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}
      <AuthField
        label="Password"
        icon="lock"
        value={values.password}
        onChangeText={(value) => updateValue('password', value)}
        secureTextEntry
        placeholder="********"
        testID="login-password"
      />
      {errors.password ? <Text style={styles.error}>{errors.password}</Text> : null}
      {formError ? <Text style={styles.formError}>{formError}</Text> : null}
      <PrimaryButton
        label={isSubmitting ? 'Signing in' : 'Log in'}
        icon="login"
        onPress={isSubmitting ? undefined : submit}
      />
      {isSubmitting ? <ActivityIndicator color={urbanColors.accent} /> : null}
      <Link href="/signup" asChild>
        <Pressable style={styles.footerLink}>
          <Text style={styles.footerText}>No account yet? Create one</Text>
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
