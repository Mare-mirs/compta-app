// BalanceBar.js - Soldes initiaux + stats totaux

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Modal
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { fmtAmount, numberToWords } from '../utils/formatters';
import { useApp } from '../store/store';
import { Btn } from './components';

// Mini stat card
const StatCard = ({ label, value, color, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
    style={[styles.statCard, { borderLeftColor: color }]}
  >
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color }]}>{fmtAmount(value)}</Text>
  </TouchableOpacity>
);

// Words modal
const WordsModal = ({ visible, amount, label, onClose }) => (
  <Modal visible={visible} transparent animationType="fade">
    <View style={styles.wordsOverlay}>
      <View style={styles.wordsBox}>
        <Text style={styles.wordsTitle}>{label}</Text>
        <Text style={styles.wordsAmount}>{fmtAmount(amount)} FCFA</Text>
        <View style={styles.wordsDivider} />
        <Text style={styles.wordsText}>{numberToWords(amount)}</Text>
        <TouchableOpacity onPress={onClose} style={styles.wordsClose}>
          <Text style={styles.wordsCloseText}>Fermer</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

export default function BalanceBar({ computed }) {
  const { state, actions } = useApp();
  const [editCaisse, setEditCaisse] = useState(String(state.initialCaisse));
  const [editBanque, setEditBanque] = useState(String(state.initialBanque));
  const [expanded, setExpanded] = useState(false);
  const [wordsModal, setWordsModal] = useState(null); // { amount, label }

  const handleApply = async () => {
    const c = parseFloat(editCaisse) || 0;
    const b = parseFloat(editBanque) || 0;
    await actions.applyBalances(c, b);
  };

  // Update inputs when state changes
  React.useEffect(() => {
    setEditCaisse(String(state.initialCaisse));
    setEditBanque(String(state.initialBanque));
  }, [state.initialCaisse, state.initialBanque, state.curMonth, state.curYear]);

  const { solde, totalCaisse, totalBanque, totalRecettes, totalDepenses, reste } = computed;

  return (
    <View style={styles.container}>
      {/* Initial balances row */}
      <View style={styles.initRow}>
        <View style={styles.initField}>
          <Text style={styles.initLabel}>SI CAISSE</Text>
          <TextInput
            value={editCaisse}
            onChangeText={setEditCaisse}
            keyboardType="numeric"
            style={styles.initInput}
          />
        </View>
        <View style={styles.initField}>
          <Text style={styles.initLabel}>SI BANQUE</Text>
          <TextInput
            value={editBanque}
            onChangeText={setEditBanque}
            keyboardType="numeric"
            style={styles.initInput}
          />
        </View>
        <Btn
          label="✓ Appliquer"
          onPress={handleApply}
          color={colors.accentGold}
          textColor="#000"
          small
          style={{ alignSelf: 'flex-end', marginBottom: 2 }}
        />
        <TouchableOpacity onPress={() => setExpanded(e => !e)} style={styles.expandBtn}>
          <Text style={styles.expandText}>{expanded ? '▲' : '▼'}</Text>
        </TouchableOpacity>
      </View>

      {/* Stats row – collapsible */}
      {expanded && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
          <StatCard
            label="Solde courant"
            value={solde}
            color={colors.accent}
            onPress={() => setWordsModal({ amount: solde, label: 'Solde courant' })}
          />
          <StatCard
            label="Caisse"
            value={totalCaisse}
            color={colors.accentGold}
            onPress={() => setWordsModal({ amount: totalCaisse, label: 'Caisse' })}
          />
          <StatCard
            label="Banque"
            value={totalBanque}
            color='#60a5fa'
            onPress={() => setWordsModal({ amount: totalBanque, label: 'Banque' })}
          />
          <StatCard
            label="Recettes"
            value={totalRecettes}
            color={colors.recette}
            onPress={() => setWordsModal({ amount: totalRecettes, label: 'Total Recettes' })}
          />
          <StatCard
            label="Dépenses"
            value={totalDepenses}
            color={colors.depense}
            onPress={() => setWordsModal({ amount: totalDepenses, label: 'Total Dépenses' })}
          />
          <StatCard
            label="Reste"
            value={reste}
            color={reste >= 0 ? colors.recette : colors.depense}
            onPress={() => setWordsModal({ amount: reste, label: 'Reste' })}
          />
        </ScrollView>
      )}

      {/* Words Modal */}
      {wordsModal && (
        <WordsModal
          visible={!!wordsModal}
          amount={wordsModal.amount}
          label={wordsModal.label}
          onClose={() => setWordsModal(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  initRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  initField: { flex: 1, minWidth: 100 },
  initLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 3,
  },
  initInput: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  expandBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 2,
  },
  expandText: { color: colors.accent, fontSize: 14 },
  statsRow: { marginTop: spacing.sm },
  statCard: {
    backgroundColor: colors.bg,
    borderLeftWidth: 3,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    minWidth: 120,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  statValue: { fontSize: 16, fontWeight: '800', fontFamily: 'monospace' },

  // Words modal
  wordsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  wordsBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: colors.accent + '60',
  },
  wordsTitle: {
    color: colors.textMuted,
    fontSize: 11,
    letterSpacing: 2,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  wordsAmount: {
    color: colors.accent,
    fontSize: 24,
    fontWeight: '900',
    fontFamily: 'monospace',
    marginBottom: spacing.md,
  },
  wordsDivider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.md },
  wordsText: {
    color: colors.text,
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  wordsClose: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  wordsCloseText: { color: colors.text, fontWeight: '700' },
});
