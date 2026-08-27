import React, {useCallback, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import axios from 'axios';
import {checkInApi} from '../api/attendance.api';
import {ErrorState} from '../components/common/ErrorState';
import {LoadingState} from '../components/common/LoadingState';
import {PrimaryButton} from '../components/common/PrimaryButton';
import {StatusBadge} from '../components/common/StatusBadge';
import {ResponsiveCard} from '../components/layout/ResponsiveCard';
import {ScreenContainer} from '../components/layout/ScreenContainer';
import {notifyDashboardRefresh} from '../constants/events';
import {useResponsive} from '../hooks/useResponsive';
import {theme} from '../theme/theme';
import {
  extractErrorCode,
  getErrorMessage,
} from '../utils/error.util';
import {
  getCurrentCoordinates,
  openAppSettings,
  requestForegroundLocationPermission,
} from '../utils/location.util';
import {formatDateTime} from '../utils/date.util';

type CheckInPhase =
  | {kind: 'idle'}
  | {kind: 'loading'; message: string}
  | {kind: 'success'; timestamp: string; distance: number}
  | {kind: 'out_of_range'; message: string}
  | {kind: 'permission_denied'; message: string; blocked?: boolean}
  | {kind: 'location_services_off'; message: string}
  | {kind: 'location_timeout'; message: string}
  | {kind: 'error'; message: string};

export function CheckInScreen() {
  const {isTablet} = useResponsive();
  const [phase, setPhase] = useState<CheckInPhase>({kind: 'idle'});

  const resetToIdle = useCallback(() => {
    setPhase({kind: 'idle'});
  }, []);

  const handleCheckIn = useCallback(async () => {
    setPhase({kind: 'loading', message: 'Requesting location permission…'});

    const permission = await requestForegroundLocationPermission();
    if (permission.kind === 'blocked') {
      setPhase({
        kind: 'permission_denied',
        message: permission.message,
        blocked: true,
      });
      return;
    }
    if (permission.kind === 'denied') {
      setPhase({
        kind: 'permission_denied',
        message: permission.message,
      });
      return;
    }

    setPhase({kind: 'loading', message: 'Getting your location…'});
    const location = await getCurrentCoordinates();

    if (location.kind === 'denied') {
      setPhase({
        kind: 'permission_denied',
        message: location.message,
      });
      return;
    }
    if (location.kind === 'services_off') {
      setPhase({
        kind: 'location_services_off',
        message: location.message,
      });
      return;
    }
    if (location.kind === 'timeout') {
      setPhase({
        kind: 'location_timeout',
        message: location.message,
      });
      return;
    }
    if (location.kind === 'unavailable') {
      setPhase({
        kind: 'error',
        message: location.message,
      });
      return;
    }

    setPhase({kind: 'loading', message: 'Submitting check-in…'});

    try {
      const result = await checkInApi({
        latitude: location.latitude,
        longitude: location.longitude,
      });

      setPhase({
        kind: 'success',
        timestamp: result.timestamp,
        distance: result.distance,
      });
      notifyDashboardRefresh();
    } catch (error) {
      const code = axios.isAxiosError(error)
        ? extractErrorCode(error.response?.data)
        : undefined;

      if (code === 'OUT_OF_RANGE') {
        setPhase({
          kind: 'out_of_range',
          message: getErrorMessage(error),
        });
        return;
      }

      setPhase({
        kind: 'error',
        message: getErrorMessage(error),
      });
    }
  }, []);

  const isLoading = phase.kind === 'loading';
  const showOpenSettings =
    phase.kind === 'permission_denied' ||
    phase.kind === 'location_services_off';

  const statusBadge = (() => {
    switch (phase.kind) {
      case 'success':
        return <StatusBadge label="Checked in" tone="success" />;
      case 'out_of_range':
        return <StatusBadge label="Outside check-in area" tone="warning" />;
      case 'permission_denied':
      case 'location_services_off':
      case 'location_timeout':
      case 'error':
        return <StatusBadge label="Check-in unavailable" tone="danger" />;
      case 'loading':
        return <StatusBadge label="Checking in…" tone="info" />;
      default:
        return <StatusBadge label="Ready to check in" tone="neutral" />;
    }
  })();

  return (
    <ScreenContainer
      contentStyle={isTablet ? styles.tabletContent : undefined}>
      <View style={[styles.intro, isTablet && styles.introTablet]}>
        <Text style={styles.title}>Check-In</Text>
        <Text style={styles.subtitle}>
          Tap Check In when you arrive at the salon. Your device location is sent
          to the server; the backend decides whether you are in range.
        </Text>
      </View>

      <ResponsiveCard style={styles.card}>
        {statusBadge}

        <Text style={styles.body}>
          Location permission is requested only when you tap Check In — not when
          you open this screen.
        </Text>

        {phase.kind === 'loading' ? (
          <LoadingState message={phase.message} />
        ) : null}

        {phase.kind === 'success' ? (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>Check-in successful</Text>
            <Text style={styles.resultBody}>
              Checked in at {formatDateTime(phase.timestamp)} (
              {Math.round(phase.distance)} m from salon).
            </Text>
          </View>
        ) : null}

        {phase.kind === 'out_of_range' ? (
          <View style={[styles.resultBox, styles.warningBox]}>
            <Text style={styles.resultTitle}>Outside check-in area</Text>
            <Text style={styles.resultBody}>{phase.message}</Text>
          </View>
        ) : null}

        {phase.kind === 'permission_denied' ? (
          <ErrorState
            compact
            title="Location permission needed"
            message={phase.message}
            onRetry={phase.blocked ? openAppSettings : handleCheckIn}
            retryLabel={phase.blocked ? 'Open Settings' : 'Try again'}
          />
        ) : null}

        {phase.kind === 'location_services_off' ? (
          <ErrorState
            compact
            title="Location services off"
            message={phase.message}
            onRetry={openAppSettings}
            retryLabel="Open Settings"
          />
        ) : null}

        {phase.kind === 'location_timeout' ? (
          <ErrorState
            compact
            title="Location timed out"
            message={phase.message}
            onRetry={handleCheckIn}
          />
        ) : null}

        {phase.kind === 'error' ? (
          <ErrorState
            compact
            title="Check-in failed"
            message={phase.message}
            onRetry={handleCheckIn}
          />
        ) : null}

        <View style={[styles.actions, isTablet && styles.actionsTablet]}>
          <PrimaryButton
            label={
              phase.kind === 'success' ? 'Check in again' : 'Check In'
            }
            onPress={handleCheckIn}
            loading={isLoading}
            disabled={isLoading}
            style={isTablet ? styles.actionTablet : undefined}
          />
          {phase.kind !== 'idle' && phase.kind !== 'loading' ? (
            <PrimaryButton
              label="Reset"
              onPress={resetToIdle}
              variant="secondary"
              disabled={isLoading}
              style={isTablet ? styles.actionTablet : undefined}
            />
          ) : null}
          {showOpenSettings && phase.kind !== 'permission_denied' ? (
            <PrimaryButton
              label="Open Settings"
              onPress={openAppSettings}
              variant="secondary"
              disabled={isLoading}
              style={isTablet ? styles.actionTablet : undefined}
            />
          ) : null}
        </View>
      </ResponsiveCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabletContent: {
    alignItems: 'center',
  },
  intro: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.xxs,
    width: '100%',
  },
  introTablet: {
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
  card: {
    gap: theme.spacing.md,
    width: '100%',
  },
  body: {
    ...theme.typography.body,
    color: theme.colors.text,
    flexShrink: 1,
  },
  resultBox: {
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.successMuted,
    padding: theme.spacing.md,
    gap: theme.spacing.xxs,
  },
  warningBox: {
    backgroundColor: theme.colors.warningMuted,
  },
  resultTitle: {
    ...theme.typography.subheading,
    color: theme.colors.text,
  },
  resultBody: {
    ...theme.typography.bodySmall,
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
  actionTablet: {
    flex: 1,
    minWidth: 160,
  },
});
