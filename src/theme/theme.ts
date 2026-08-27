/**
 * Shared design tokens. Screens and components must reference these values
 * instead of hardcoded sizes/colors so layout stays consistent and responsive.
 */
export const theme = {
  colors: {
    background: '#F7F6F4',
    surface: '#FFFFFF',
    surfaceMuted: '#EFEDE9',
    border: '#D9D4CC',
    text: '#1C1917',
    textSecondary: '#57534E',
    textInverse: '#FFFFFF',
    primary: '#0F766E',
    primaryPressed: '#0D5F59',
    danger: '#B91C1C',
    dangerMuted: '#FEE2E2',
    success: '#15803D',
    successMuted: '#DCFCE7',
    warning: '#B45309',
    warningMuted: '#FEF3C7',
    info: '#1D4ED8',
    infoMuted: '#DBEAFE',
    overlay: 'rgba(28, 25, 23, 0.45)',
  },
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 16,
    full: 999,
  },
  typography: {
    title: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700' as const,
    },
    heading: {
      fontSize: 22,
      lineHeight: 28,
      fontWeight: '700' as const,
    },
    subheading: {
      fontSize: 18,
      lineHeight: 24,
      fontWeight: '600' as const,
    },
    body: {
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '400' as const,
    },
    bodySmall: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '400' as const,
    },
    caption: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '500' as const,
    },
    button: {
      fontSize: 16,
      lineHeight: 20,
      fontWeight: '600' as const,
    },
  },
  breakpoints: {
    /** ~small Android phones (e.g. 360dp class) */
    smallPhoneMax: 360,
    /** large phones — Pro Max / big Android (~430dp+) */
    largePhoneMin: 430,
    /** tablet / iPad / large Android tablet */
    tabletMin: 768,
  },
  minTouchTarget: 44,
} as const;

export type Theme = typeof theme;
