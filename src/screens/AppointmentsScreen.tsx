import React, {useCallback, useMemo, useState} from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import {listAppointmentsApi} from '../api/appointment.api';
import {EmptyState} from '../components/common/EmptyState';
import {ErrorState} from '../components/common/ErrorState';
import {LoadingState} from '../components/common/LoadingState';
import {StatusBadge} from '../components/common/StatusBadge';
import {ResponsiveCard} from '../components/layout/ResponsiveCard';
import {ScreenContainer} from '../components/layout/ScreenContainer';
import {useResponsive} from '../hooks/useResponsive';
import {theme} from '../theme/theme';
import type {Appointment} from '../types/appointment.types';
import {
  formatDisplayDate,
  formatDisplayTime,
  todayUtcDateString,
} from '../utils/date.util';
import {formatEntityLabel} from '../utils/entity.util';
import {getErrorMessage} from '../utils/error.util';
import {
  appointmentStatusLabel,
  appointmentStatusTone,
} from '../utils/status.util';

export function AppointmentsScreen() {
  const {isSmallPhone, isTablet, listNumColumns} = useResponsive();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const todayDate = todayUtcDateString();

  const loadAppointments = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const rows = await listAppointmentsApi({date: todayDate});
      setAppointments(rows);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setAppointments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [todayDate]);

  React.useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const listHeader = useMemo(
    () => (
      <View style={styles.header}>
        <Text style={styles.title}>Today’s Appointments</Text>
        <Text style={styles.subtitle} numberOfLines={3}>
          {formatDisplayDate(todayDate)} (UTC) — read-only on mobile
        </Text>
      </View>
    ),
    [todayDate],
  );

  const renderItem: ListRenderItem<Appointment> = useCallback(
    ({item}) => (
      <View style={styles.listItem}>
        <ResponsiveCard style={styles.row}>
          <View style={styles.rowHeader}>
            <Text style={styles.dateTime} numberOfLines={2}>
              {formatDisplayDate(item.date)} ·{' '}
              {formatDisplayTime(item.startTime)}
            </Text>
            <StatusBadge
              label={appointmentStatusLabel(item.status)}
              tone={appointmentStatusTone(item.status)}
              style={styles.statusBadge}
            />
          </View>

          <View style={styles.details}>
            <DetailLine
              label="Client"
              value={formatEntityLabel(item.client, 'Unknown client')}
              compact={isSmallPhone}
            />
            <DetailLine
              label="Service"
              value={formatEntityLabel(item.service, 'Unknown service')}
              compact={isSmallPhone}
            />
            <DetailLine
              label="Staff"
              value={formatEntityLabel(item.staff, 'Unknown staff')}
              compact={isSmallPhone}
            />
          </View>
        </ResponsiveCard>
      </View>
    ),
    [isSmallPhone],
  );

  const listEmpty = useMemo(() => {
    if (loading) {
      return <LoadingState message="Loading appointments…" />;
    }
    if (errorMessage) {
      return (
        <ErrorState
          title="Could not load appointments"
          message={errorMessage}
          onRetry={() => loadAppointments()}
        />
      );
    }
    return (
      <EmptyState
        title="No appointments today"
        message="There are no appointments scheduled for today. Creating and editing appointments stays on the web panel."
      />
    );
  }, [loading, errorMessage, loadAppointments]);

  return (
    <ScreenContainer scroll={false}>
      <FlatList
        key={`appointments-${listNumColumns}`}
        style={styles.flex}
        data={loading || errorMessage ? [] : appointments}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={listNumColumns}
        columnWrapperStyle={isTablet ? styles.columnWrapper : undefined}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadAppointments(true)}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

type DetailLineProps = {
  label: string;
  value: string;
  compact?: boolean;
};

function DetailLine({label, value, compact}: DetailLineProps) {
  return (
    <View style={[styles.detailLine, compact && styles.detailLineCompact]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={3}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    marginBottom: theme.spacing.md,
    gap: theme.spacing.xxs,
    width: '100%',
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
  listContent: {
    flexGrow: 1,
  },
  listItem: {
    flex: 1,
    marginBottom: theme.spacing.sm,
  },
  columnWrapper: {
    gap: theme.spacing.sm,
  },
  row: {
    gap: theme.spacing.sm,
    flex: 1,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  dateTime: {
    ...theme.typography.subheading,
    color: theme.colors.text,
    flexShrink: 1,
    flex: 1,
    minWidth: 0,
  },
  statusBadge: {
    flexShrink: 0,
    maxWidth: '100%',
  },
  details: {
    gap: theme.spacing.xs,
  },
  detailLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  detailLineCompact: {
    flexDirection: 'column',
    gap: theme.spacing.xxs,
  },
  detailLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    minWidth: 56,
    flexShrink: 0,
  },
  detailValue: {
    ...theme.typography.body,
    color: theme.colors.text,
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
});
