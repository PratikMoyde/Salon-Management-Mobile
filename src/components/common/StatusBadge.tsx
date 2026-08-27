import React from 'react';
import {StyleSheet, Text, View, type StyleProp, type ViewStyle} from 'react-native';
import {theme} from '../../theme/theme';

export type StatusBadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

type StatusBadgeProps = {
  label: string;
  tone?: StatusBadgeTone;
  style?: StyleProp<ViewStyle>;
};

const toneStyles: Record<
  StatusBadgeTone,
  {backgroundColor: string; color: string}
> = {
  neutral: {
    backgroundColor: theme.colors.surfaceMuted,
    color: theme.colors.textSecondary,
  },
  success: {
    backgroundColor: theme.colors.successMuted,
    color: theme.colors.success,
  },
  warning: {
    backgroundColor: theme.colors.warningMuted,
    color: theme.colors.warning,
  },
  danger: {
    backgroundColor: theme.colors.dangerMuted,
    color: theme.colors.danger,
  },
  info: {
    backgroundColor: theme.colors.infoMuted,
    color: theme.colors.info,
  },
};

/**
 * Compact status chip. Uses flex-shrink-friendly padding (no fixed width)
 * so long labels wrap/flow instead of clipping on small phones.
 */
export function StatusBadge({
  label,
  tone = 'neutral',
  style,
}: StatusBadgeProps) {
  const colors = toneStyles[tone];

  return (
    <View
      style={[
        styles.badge,
        {backgroundColor: colors.backgroundColor},
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${label}`}>
      <Text style={[styles.label, {color: colors.color}]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xxs,
  },
  label: {
    ...theme.typography.caption,
    flexShrink: 1,
  },
});
