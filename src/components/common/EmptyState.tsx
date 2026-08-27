import React from 'react';
import {StyleSheet, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import {theme} from '../../theme/theme';

type EmptyStateProps = {
  title: string;
  message?: string;
  style?: StyleProp<ViewStyle>;
};

export function EmptyState({title, message, style}: EmptyStateProps) {
  return (
    <View style={[styles.container, style]} accessibilityRole="summary">
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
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
    gap: theme.spacing.xs,
  },
  title: {
    ...theme.typography.subheading,
    color: theme.colors.text,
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
});
