// App.js - Entry point — Expo Snack compatible
// Dependencies needed in Snack package.json:
//   expo-sqlite: ~14.0.0
//   @react-navigation/native: ^6.0.0
//   @react-navigation/bottom-tabs: ^6.0.0
//   react-native-safe-area-context: ^4.0.0
//   react-native-screens: ~3.31.0

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/store/store';
import LedgerScreen from './src/screens/LedgerScreen';
import { colors } from './src/utils/theme';

function AppContent() {
  const { state } = useApp();

  if (!state.ready) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashIcon}>📘</Text>
        <Text style={styles.splashTitle}>COMPTA</Text>
        <Text style={styles.splashSub}>Chargement de la base de données...</Text>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} size="large" />
      </View>
    );
  }

  if (state.error) {
    return (
      <View style={styles.splash}>
        <Text style={[styles.splashIcon, { color: colors.depense }]}>⚠️</Text>
        <Text style={[styles.splashTitle, { color: colors.depense }]}>Erreur</Text>
        <Text style={styles.splashSub}>{state.error}</Text>
      </View>
    );
  }

  return <LedgerScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  splashIcon: {
    fontSize: 56,
    marginBottom: 16,
  },
  splashTitle: {
    color: colors.accent,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 8,
    marginBottom: 8,
  },
  splashSub: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});
