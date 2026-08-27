import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useResponsive} from '../../hooks/useResponsive';
import {theme} from '../../theme/theme';

type ScreenContainerProps = {
  children: React.ReactNode;
  /** When false, content is not wrapped in a ScrollView (e.g. lists that scroll themselves). */
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle' | 'children'>;
};

/**
 * Shared screen shell: safe areas + responsive horizontal padding + optional scroll.
 * Applies bottom safe-area inset on all screens (home indicator / gesture bar).
 */
export function ScreenContainer({
  children,
  scroll = true,
  style,
  contentStyle,
  scrollViewProps,
}: ScreenContainerProps) {
  const {contentPadding, contentMaxWidth} = useResponsive();

  const bodyStyle = [
    styles.content,
    {
      paddingHorizontal: contentPadding,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
      maxWidth: contentMaxWidth,
      width: '100%' as const,
      alignSelf: 'center' as const,
    },
    contentStyle,
  ];

  return (
    <SafeAreaView
      style={[styles.safe, style]}
      edges={['top', 'left', 'right', 'bottom']}>
      {scroll ? (
        <ScrollView
          {...scrollViewProps}
          contentContainerStyle={bodyStyle}
          keyboardShouldPersistTaps={
            scrollViewProps?.keyboardShouldPersistTaps ?? 'handled'
          }
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, bodyStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
});
