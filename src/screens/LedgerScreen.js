// LedgerScreen.js - Main accounting screen

import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { useApp } from '../store/store';
import Header from '../components/Header';
import BalanceBar from '../components/BalanceBar';
import LedgerTable from '../components/LedgerTable';
import EntryForm from '../components/EntryForm';
import EditModal from '../components/EditModal';
import ExportScreen from './ExportScreen';

export default function LedgerScreen() {
  const { state, actions } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [showExport, setShowExport] = useState(false);

  // ─── Compute running balances ─────────────────────────────────────────────
  const computed = useMemo(() => {
    let soldeCaisse = state.initialCaisse;
    let soldeBanque = state.initialBanque;
    let totalRecettes = 0;
    let totalDepenses = 0;

    const rows = state.entries.map((entry) => {
      if (entry.type_op === 'Recette') totalRecettes += parseFloat(entry.montant || 0);
      else totalDepenses += parseFloat(entry.montant || 0);

      const ec = parseFloat(entry.caisse || 0);
      const eb = parseFloat(entry.banque || 0);

      soldeCaisse += ec;
      soldeBanque += eb;

      return {
        ...entry,
        _solde: soldeCaisse,
        _caisseDisplay: soldeCaisse - soldeBanque,
        _banqueEntry: eb,
        _banqueDisplay: soldeBanque,
      };
    });

    return {
      rows,
      initialCaisse: state.initialCaisse,
      initialBanque: state.initialBanque,
      solde: soldeCaisse,
      totalCaisse: soldeCaisse - soldeBanque,
      totalBanque: soldeBanque,
      totalRecettes,
      totalDepenses,
      reste: totalRecettes - totalDepenses,
    };
  }, [state.entries, state.initialCaisse, state.initialBanque]);

  return (
    <SafeAreaView style={styles.root}>
      <Header />
      <BalanceBar computed={computed} />

      {/* Main table */}
      <View style={styles.tableArea}>
        <LedgerTable
          computed={computed}
          onEdit={(entry) => setEditEntry(entry)}
          onDelete={async (id) => await actions.deleteEntry(id)}
        />
      </View>

      {/* FAB: Add entry */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddForm(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Export button */}
      <TouchableOpacity
        style={styles.exportFab}
        onPress={() => setShowExport(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.exportFabIcon}>📊</Text>
      </TouchableOpacity>

      {/* Modals */}
      <EntryForm
        visible={showAddForm}
        onClose={() => setShowAddForm(false)}
      />
      <EditModal
        visible={!!editEntry}
        entry={editEntry}
        onClose={() => setEditEntry(null)}
      />
      <ExportScreen
        visible={showExport}
        onClose={() => setShowExport(false)}
        computed={computed}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  tableArea: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: Platform.OS === 'ios' ? 100 : 80,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
  fabIcon: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '300',
  },
  exportFab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: Platform.OS === 'ios' ? 166 : 146,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accentGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accentGold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  exportFabIcon: { fontSize: 22 },
});
