import React, {useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {PrimaryButton} from '../components/common/PrimaryButton';
import {ResponsiveCard} from '../components/layout/ResponsiveCard';
import {ScreenContainer} from '../components/layout/ScreenContainer';
import {useAuth} from '../hooks/useAuth';
import {useResponsive} from '../hooks/useResponsive';
import {getErrorMessage} from '../utils/error.util';
import {theme} from '../theme/theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  email?: string;
  password?: string;
};

function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email is required';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address';
  }

  if (!password) {
    errors.password = 'Password is required';
  }

  return errors;
}

export function LoginScreen() {
  const {login} = useAuth();
  const {isTablet, isSmallPhone, height} = useResponsive();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Short devices (SE class) keep the form top-aligned so the keyboard never hides Sign in. */
  const isCompactHeight = height < 700;

  const handleSubmit = async () => {
    const nextFieldErrors = validateLoginForm(email, password);
    setFieldErrors(nextFieldErrors);
    setSubmitError(null);

    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
      });
    } catch (error) {
      setSubmitError(getErrorMessage(error, {isLoginAttempt: true}));
    } finally {
      setIsSubmitting(false);
    }
  };

  const useTopAlignedForm = isSmallPhone || isCompactHeight;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? theme.spacing.sm : 0}>
      <ScreenContainer
        contentStyle={[
          styles.scrollContent,
          useTopAlignedForm
            ? styles.scrollContentTop
            : styles.scrollContentCentered,
          isTablet && styles.scrollContentTablet,
        ]}>
        <View style={[styles.hero, isTablet && styles.heroTablet]}>
          <Text style={styles.brand}>Salon CRM</Text>
          <Text style={styles.subtitle}>
            Staff check-in and today’s appointments
          </Text>
        </View>

        {submitError ? (
          <View style={styles.submitErrorBox} accessibilityRole="alert">
            <Text style={styles.submitErrorText}>{submitError}</Text>
          </View>
        ) : null}

        <ResponsiveCard style={styles.card}>
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={[
              styles.input,
              fieldErrors.email ? styles.inputError : null,
            ]}
            placeholder="you@salon.com"
            placeholderTextColor={theme.colors.textSecondary}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            value={email}
            onChangeText={value => {
              setEmail(value);
              if (fieldErrors.email) {
                setFieldErrors(current => ({...current, email: undefined}));
              }
            }}
            editable={!isSubmitting}
            accessibilityLabel="Email"
          />
          {fieldErrors.email ? (
            <Text style={styles.fieldError}>{fieldErrors.email}</Text>
          ) : null}

          <Text style={styles.fieldLabel}>Password</Text>
          <TextInput
            style={[
              styles.input,
              fieldErrors.password ? styles.inputError : null,
            ]}
            placeholder="••••••••"
            placeholderTextColor={theme.colors.textSecondary}
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            value={password}
            onChangeText={value => {
              setPassword(value);
              if (fieldErrors.password) {
                setFieldErrors(current => ({...current, password: undefined}));
              }
            }}
            editable={!isSubmitting}
            accessibilityLabel="Password"
            returnKeyType="go"
            onSubmitEditing={() => {
              void handleSubmit();
            }}
          />
          {fieldErrors.password ? (
            <Text style={styles.fieldError}>{fieldErrors.password}</Text>
          ) : null}

          <PrimaryButton
            label={isSubmitting ? 'Signing in…' : 'Sign in'}
            onPress={() => {
              void handleSubmit();
            }}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={styles.submit}
          />
        </ResponsiveCard>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xxl,
  },
  scrollContentTop: {
    justifyContent: 'flex-start',
    paddingTop: theme.spacing.md,
  },
  scrollContentCentered: {
    justifyContent: 'center',
  },
  scrollContentTablet: {
    paddingTop: theme.spacing.xxl,
  },
  hero: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  heroTablet: {
    alignItems: 'center',
  },
  brand: {
    ...theme.typography.title,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    flexShrink: 1,
  },
  submitErrorBox: {
    width: '100%',
    backgroundColor: theme.colors.dangerMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  submitErrorText: {
    ...theme.typography.bodySmall,
    color: theme.colors.danger,
    textAlign: 'center',
    flexShrink: 1,
  },
  card: {
    gap: theme.spacing.xxs,
  },
  fieldLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  input: {
    minHeight: theme.minTouchTarget,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.sm,
    ...theme.typography.body,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  inputError: {
    borderColor: theme.colors.danger,
  },
  fieldError: {
    ...theme.typography.caption,
    color: theme.colors.danger,
    marginTop: theme.spacing.xxs,
  },
  submit: {
    marginTop: theme.spacing.md,
  },
});
