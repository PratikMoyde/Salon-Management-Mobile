import {createNativeStackNavigator} from '@react-navigation/native-stack';
import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {AppointmentsScreen} from '../screens/AppointmentsScreen';
import {CheckInScreen} from '../screens/CheckInScreen';
import {DashboardScreen} from '../screens/DashboardScreen';
import {useAuth} from '../hooks/useAuth';
import {theme} from '../theme/theme';
import type {AppStackParamList} from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

function DashboardLogoutButton() {
  const {logout} = useAuth();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Sign out"
      hitSlop={theme.spacing.xs}
      onPress={() => {
        void logout();
      }}
      style={({pressed}) => [styles.logoutButton, pressed && styles.pressed]}>
      <Text style={styles.logoutLabel}>Sign out</Text>
    </Pressable>
  );
}

export function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {backgroundColor: theme.colors.surface},
        headerTintColor: theme.colors.primary,
        headerTitleStyle: {
          ...theme.typography.subheading,
          color: theme.colors.text,
        },
        contentStyle: {backgroundColor: theme.colors.background},
      }}>
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerRight: () => <DashboardLogoutButton />,
        }}
      />
      <Stack.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{title: 'Check-In'}}
      />
      <Stack.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{title: "Today's Appointments"}}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    minHeight: theme.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xs,
  },
  logoutLabel: {
    ...theme.typography.bodySmall,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
