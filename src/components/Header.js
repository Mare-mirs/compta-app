// Header.js - Top navigation with month/year selectors

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, TextInput
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { MONTHS_FR } from '../utils/formatters';
import { useApp } from '../store/store';

const YEARS = Array.from({ length: 141 }, (_, i) => 1960 + i); // 1960 – 2100

export default function Header() {
  const { state, actions } = useApp();
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [yearSearch, setYearSearch] = useState('');

  const monthLabel = MONTHS_FR[state.curMonth - 1];
  const filteredYears = YEARS.filter(y => y.toString().includes(yearSearch));

  const selectMonth = (idx) => {
    setShowMonthPicker(false);
    actions.changeMonth(state.curYear, idx + 1);
  };

  const selectYear = (y) => {
    setShowYearPicker(false);
    setYearSearch('');
    actions.changeMonth(y, state.curMonth);
  };

  return (
    <View style={styles.header}>
      {/* Logo / Brand */}
      <View style={styles.brand}>
        <Text style={styles.brandIcon}>📘</Text>
        <View>
          <Text style={styles.brandName}>COMPTA</Text>
          <Text style={styles.brandSub}>BILAN DU MOIS</Text>
        </View>
      </View>

      {/* Month / Year Selectors */}
      <View style={styles.selectors}>
        <TouchableOpacity style={styles.pill} onPress={() => setShowMonthPicker(true)} activeOpacity={0.8}>
          <Text style={styles.pillText}>{monthLabel}</Text>
          <Text style={styles.pillArrow}>▾</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.pill, styles.pillYear]} onPress={() => setShowYearPicker(true)} activeOpacity={0.8}>
          <Text style={styles.pillText}>{state.curYear}</Text>
          <Text style={styles.pillArrow}>▾</Text>
        </TouchableOpacity>
      </View>

      {/* Month Picker Modal */}
      <Modal visible={showMonthPicker} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Sélectionner le mois</Text>
            <View style={styles.monthGrid}>
              {MONTHS_FR.map((m, i) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.monthCell, i + 1 === state.curMonth && styles.monthCellActive]}
                  onPress={() => selectMonth(i)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.monthCellText, i + 1 === state.curMonth && styles.monthCellTextActive]}>
                    {m.slice(0, 3).toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowMonthPicker(false)}>
              <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Year Picker Modal */}
      <Modal visible={showYearPicker} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Sélectionner l'année</Text>
            <TextInput
              value={yearSearch}
              onChangeText={setYearSearch}
              placeholder="Rechercher..."
              placeholderTextColor={colors.textFaint}
              style={styles.yearSearch}
              keyboardType="number-pad"
            />
            <ScrollView style={{ maxHeight: 220 }}>
              {filteredYears.map((y) => (
                <TouchableOpacity
                  key={y}
                  style={[styles.yearRow, y === state.curYear && styles.yearRowActive]}
                  onPress={() => selectYear(y)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.yearRowText, y === state.curYear && styles.yearRowTextActive]}>
                    {y}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.closeBtn} onPress={() => { setShowYearPicker(false); setYearSearch(''); }}>
              <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandIcon: { fontSize: 28 },
  brandName: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
  },
  brandSub: {
    color: colors.textMuted,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '600',
  },
  selectors: { flexDirection: 'row', gap: spacing.sm },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.accent + '60',
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    gap: spacing.xs,
  },
  pillYear: { minWidth: 70 },
  pillText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  pillArrow: { color: colors.accent, fontSize: 12 },

  // Modal
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  pickerSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  pickerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  monthCell: {
    width: 68,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  monthCellActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  monthCellText: { color: colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  monthCellTextActive: { color: colors.white },
  yearSearch: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: 14,
    marginBottom: spacing.md,
  },
  yearRow: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  yearRowActive: { backgroundColor: colors.accent + '33' },
  yearRowText: { color: colors.textMuted, fontSize: 14 },
  yearRowTextActive: { color: colors.accentLight, fontWeight: '700' },
  closeBtn: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  closeBtnText: { color: colors.text, fontWeight: '700' },
});
