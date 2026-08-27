import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';
import React, {useCallback, useState} from 'react';
import {RefreshControl, ScrollView, StyleSheet, Text, View} from 'react-native';
import {getDashboardApi} from '../api/dashboard.api';
import {ErrorState} from '../components/common/ErrorState';
import {LoadingState} from '../components/common/LoadingState';
import {PrimaryButton} from '../components/common/PrimaryButton';
import {StatusBadge} from '../components/common/StatusBadge';
import {ResponsiveCard} from '../components/layout/ResponsiveCard';
import {ScreenContainer} from '../components/layout/ScreenContainer';
import {subscribeDashboardRefresh} from '../constants/events';
import {useAuth} from '../hooks/useAuth';
import {useResponsive} from '../hooks/useResponsive';
import type {AppStackParamList} from '../navigation/types';
import {theme} from '../theme/theme';
import type {DashboardData} from '../types/dashboard.types';
import {isAdminDashboard, isTenantDashboard} from '../types/dashboard.types';
import {formatDateTime} from '../utils/date.util';
import {getErrorMessage} from '../utils/error.util';
import {
  attendanceStatusLabel,
  attendanceStatusTone,
  subscriptionStatusLabel,
  subscriptionStatusTone,
} from '../utils/status.util';

type DashboardNavigation = NativeStackNavigationProp<
  AppStackParamList,
  'Dashboard'
>;

export function DashboardScreen() {
  const navigation = useNavigation<DashboardNavigation>();
  const {user} = useAuth();
  const {isTablet, statCardBasis} = useResponsive();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const data = await getDashboardApi();
      setDashboard(data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setDashboard(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard]),
  );

  React.useEffect(() => {
    return subscribeDashboardRefresh(() => {
      void loadDashboard(true);
    });
  }, [loadDashboard]);

  const renderTenantStats = () => {
    if (!dashboard || !isTenantDashboard(dashboard)) {
      return null;
    }

    const checkedIn = dashboard.attendance.checkedIn === true;

    return (
      <>
        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Today’s appointments</Text>
          <Text style={styles.statValue}>
            {dashboard.todayAppointmentCount}
          </Text>
        </ResponsiveCard>

        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Subscription</Text>
          <StatusBadge
            label={subscriptionStatusLabel(dashboard.subscription.status)}
            tone={subscriptionStatusTone(dashboard.subscription.status)}
          />
          {dashboard.subscription.currentPlan ? (
            <Text style={styles.statHint} numberOfLines={2}>
              {dashboard.subscription.currentPlan.name}
            </Text>
          ) : null}
        </ResponsiveCard>

        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Attendance</Text>
          <StatusBadge
            label={attendanceStatusLabel(checkedIn)}
            tone={attendanceStatusTone(checkedIn)}
          />
          {checkedIn && dashboard.attendance.checkInAt ? (
            <Text style={styles.statHint} numberOfLines={2}>
              {formatDateTime(dashboard.attendance.checkInAt)}
            </Text>
          ) : null}
        </ResponsiveCard>
      </>
    );
  };

  const renderAdminStats = () => {
    if (!dashboard || !isAdminDashboard(dashboard)) {
      return null;
    }

    return (
      <>
        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Today’s appointments (all salons)</Text>
          <Text style={styles.statValue}>
            {dashboard.todayAppointmentCount}
          </Text>
        </ResponsiveCard>

        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Salons</Text>
          <Text style={styles.statValue}>{dashboard.salons.length}</Text>
        </ResponsiveCard>

        <ResponsiveCard style={[styles.statCard, {flexBasis: statCardBasis}]}>
          <Text style={styles.statLabel}>Attendance</Text>
          <StatusBadge
            label="Not applicable"
            tone="neutral"
          />
          {dashboard.attendance.message ? (
            <Text style={styles.statHint} numberOfLines={3}>
              {dashboard.attendance.message}
            </Text>
          ) : null}
        </ResponsiveCard>
      </>
    );
  };

  const body = loading ? (
    <LoadingState message="Loading dashboard…" />
  ) : errorMessage ? (
    <ErrorState
      title="Could not load dashboard"
      message={errorMessage}
      onRetry={() => loadDashboard()}
    />
  ) : (
    <>
      <View style={[styles.grid, isTablet && styles.gridTablet]}>
        {renderTenantStats()}
        {renderAdminStats()}
      </View>

      <View style={[styles.actions, isTablet && styles.actionsTablet]}>
        <PrimaryButton
          label="Go to Check-In"
          onPress={() => navigation.navigate('CheckIn')}
          style={isTablet ? styles.actionButtonTablet : undefined}
        />
        <PrimaryButton
          label="Today’s Appointments"
          onPress={() => navigation.navigate('Appointments')}
          variant="secondary"
          style={isTablet ? styles.actionButtonTablet : undefined}
        />
      </View>
    </>
  );

  return (
    <ScreenContainer scroll={false}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={[styles.header, isTablet && styles.headerTablet]}>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {user ? `Signed in as ${user.name}` : 'Staff dashboard'}
          </Text>
        </View>
        {body}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.xxs,
  },
  headerTablet: {
    alignItems: 'center',
  },
  title: {
    ...theme.typography.heading,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.bodySmall,
    color: theme.colors.textSecondary,
    flexShrink: 1,
  },
  grid: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  gridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    flexGrow: 1,
    minWidth: 0,
    gap: theme.spacing.xs,
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    flexShrink: 1,
  },
  statValue: {
    ...theme.typography.heading,
    color: theme.colors.text,
  },
  statHint: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    flexShrink: 1,
  },
  actions: {
    gap: theme.spacing.sm,
  },
  actionsTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionButtonTablet: {
    flex: 1,
    minWidth: 200,
  },
});
