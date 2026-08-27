import {NavigationContainer} from '@react-navigation/native';
import React from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {LoadingState} from '../components/common/LoadingState';
import {useAuth} from '../hooks/useAuth';
import {theme} from '../theme/theme';
import {AppStack} from './AppStack';
import {AuthStack} from './AuthStack';

function RootNavigation() {
  const {isAuthenticated, isLoading} = useAuth();

  if (isLoading) {
    return (
      <View style={styles.boot}>
        <LoadingState message="Restoring session…" />
      </View>
    );
  }

  return isAuthenticated ? <AppStack /> : <AuthStack />;
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <RootNavigation />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
  },
});
