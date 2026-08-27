import {useWindowDimensions} from 'react-native';
import {theme} from '../theme/theme';

export type ResponsiveInfo = {
  width: number;
  height: number;
  isLandscape: boolean;
  isSmallPhone: boolean;
  isLargePhone: boolean;
  isTablet: boolean;
  /** Horizontal content padding that scales with device class */
  contentPadding: number;
  /** Max content width on tablets so forms don't stretch edge-to-edge */
  contentMaxWidth: number | undefined;
  /** FlatList / grid column count for card lists */
  listNumColumns: 1 | 2;
  /** Dashboard stat-card flex basis (percent string for flexWrap rows) */
  statCardBasis: string;
};

/**
 * Shared breakpoint helpers so screens adapt without duplicating Dimensions logic.
 */
export function useResponsive(): ResponsiveInfo {
  const {width, height} = useWindowDimensions();
  const isLandscape = width > height;
  const isTablet = width >= theme.breakpoints.tabletMin;
  const isSmallPhone =
    !isTablet && width <= theme.breakpoints.smallPhoneMax;
  const isLargePhone =
    !isTablet && width >= theme.breakpoints.largePhoneMin;

  const contentPadding = isTablet
    ? theme.spacing.xl
    : isSmallPhone
      ? theme.spacing.sm
      : theme.spacing.md;

  const contentMaxWidth = isTablet ? 720 : undefined;
  const listNumColumns = isTablet ? 2 : 1;
  const statCardBasis = isTablet ? '48%' : '100%';

  return {
    width,
    height,
    isLandscape,
    isSmallPhone,
    isLargePhone,
    isTablet,
    contentPadding,
    contentMaxWidth,
    listNumColumns,
    statCardBasis,
  };
}
