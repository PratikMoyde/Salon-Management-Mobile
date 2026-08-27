import React from 'react';
import {StyleSheet, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import {theme} from '../../theme/theme';
import {PrimaryButton} from './PrimaryButton';

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Reduced padding when nested inside another card/panel */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  compact = false,
  style,
}: ErrorStateProps) {
  return (
    <View
      style={[styles.container, compact && styles.compact, style]}
      accessibilityRole="alert">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <PrimaryButton
          label={retryLabel}
          onPress={onRetry}
          variant="secondary"
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  compact: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: 0,
  },
  title: {
    ...theme.typography.subheading,
    color: theme.colors.danger,
    textAlign: 'center',
    flexShrink: 1,
    width: '100%',
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    flexShrink: 1,
    width: '100%',
  },
  button: {
    marginTop: theme.spacing.xs,
    alignSelf: 'stretch',
  },
});
