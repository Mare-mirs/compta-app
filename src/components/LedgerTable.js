// LedgerTable.js - Scrollable ledger entries table

import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { fmtAmount, isoToDisplay, numberToWords } from '../utils/formatters';
import { useApp } from '../store/store';
import { ConfirmModal } from './components';

const COL_WIDTHS = {
  date: 88,
  num: 72,
  libelle: 200,
  ref: 90,
  montant: 100,
  solde: 100,
  caisse: 90,
  banque: 90,
};

const TOTAL_WIDTH = Object.values(COL_WIDTHS).reduce((a, b) => a + b, 0) + 60; // for num recette + dep

const HeaderCell = ({ label, width, align = 'left', subLabel }) => (
  <View style={[styles.headerCell, { width }, align === 'right' && styles.alignRight]}>
    <Text style={styles.headerText}>{label}</Text>
    {subLabel ? <Text style={styles.headerSub}>{subLabel}</Text> : null}
  </View>
);

const Cell = ({ value, width, align = 'left', color, bold, italic }) => (
  <View style={[styles.cell, { width }, align === 'right' && styles.alignRight]}>
    <Text
      style={[
        styles.cellText,
        color && { color },
        bold && { fontWeight: '800' },
        italic && { fontStyle: 'italic' },
      ]}
      numberOfLines={1}
    >
      {value}
    </Text>
  </View>
);

export default function LedgerTable({ computed, onEdit, onDelete }) {
  const { state, actions } = useApp();
  const [deleteId, setDeleteId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);

  const { rows, initialCaisse, initialBanque } = computed;

  const handleSearch = (text) => {
    setSearch(text);
    if (searchTimeout) clearTimeout(searchTimeout);
    const t = setTimeout(() => actions.search(text), 400);
    setSearchTimeout(t);
  };

  const handleDelete = async () => {
    if (deleteId) {
      await onDelete(deleteId);
      setDeleteId(null);
      setSelectedId(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <TextInput
          value={search}
          onChangeText={handleSearch}
          placeholder="🔍 Rechercher libellé, n°, référence..."
          placeholderTextColor={colors.textFaint}
          style={styles.searchInput}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Column headers */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ width: TOTAL_WIDTH }}>
          {/* Header rows */}
          <View style={styles.headerRow}>
            <HeaderCell label="Dates" width={COL_WIDTHS.date} />
            <View style={{ width: COL_WIDTHS.num * 2 }}>
              <Text style={[styles.headerText, { paddingLeft: spacing.sm }]}>Numéros</Text>
              <View style={{ flexDirection: 'row' }}>
                <HeaderCell label="Recettes" width={COL_WIDTHS.num} />
                <HeaderCell label="Dépenses" width={COL_WIDTHS.num} />
              </View>
            </View>
            <HeaderCell label="LIBELLÉS" width={COL_WIDTHS.libelle} />
            <HeaderCell label="Réf. Pièces" width={COL_WIDTHS.ref} />
            <View style={{ width: COL_WIDTHS.montant * 2 }}>
              <Text style={[styles.headerText, { paddingLeft: spacing.sm }]}>Montant</Text>
              <View style={{ flexDirection: 'row' }}>
                <HeaderCell label="Recettes" width={COL_WIDTHS.montant} align="right" />
                <HeaderCell label="Dépenses" width={COL_WIDTHS.montant} align="right" />
              </View>
            </View>
            <HeaderCell label="Soldes" width={COL_WIDTHS.solde} align="right" />
            <View style={{ width: COL_WIDTHS.caisse + COL_WIDTHS.banque }}>
              <Text style={[styles.headerText, { paddingLeft: spacing.sm }]}>Ventilation</Text>
              <View style={{ flexDirection: 'row' }}>
                <HeaderCell label="Caisse" width={COL_WIDTHS.caisse} align="right" />
                <HeaderCell label="Banque" width={COL_WIDTHS.banque} align="right" />
              </View>
            </View>
          </View>

          {/* Initial balance row */}
          <View style={[styles.dataRow, styles.reportRow]}>
            <Cell value="—" width={COL_WIDTHS.date} />
            <Cell value="" width={COL_WIDTHS.num} />
            <Cell value="" width={COL_WIDTHS.num} />
            <Cell value="Report : Solde initial" width={COL_WIDTHS.libelle} color={colors.accent} bold italic />
            <Cell value="—" width={COL_WIDTHS.ref} />
            <Cell value="" width={COL_WIDTHS.montant} align="right" />
            <Cell value="" width={COL_WIDTHS.montant} align="right" />
            <Cell value={fmtAmount(initialCaisse)} width={COL_WIDTHS.solde} align="right" color={colors.accent} bold />
            <Cell value={fmtAmount(initialCaisse - initialBanque)} width={COL_WIDTHS.caisse} align="right" color={colors.accentGold} bold />
            <Cell value={fmtAmount(initialBanque)} width={COL_WIDTHS.banque} align="right" color="#60a5fa" bold />
          </View>

          {/* Data rows */}
          {rows.map((row, idx) => {
            const isSelected = selectedId === row.id;
            const isRec = row.type_op === 'Recette';
            const rowColor = isSelected ? colors.accent + '22'
              : idx % 2 === 0 ? colors.surface : colors.surfaceAlt;

            return (
              <TouchableOpacity
                key={row.id}
                onPress={() => setSelectedId(isSelected ? null : row.id)}
                onLongPress={() => { setSelectedId(row.id); onEdit(row); }}
                activeOpacity={0.8}
              >
                <View style={[styles.dataRow, { backgroundColor: rowColor }, isSelected && styles.selectedRow]}>
                  <Cell value={isoToDisplay(row.date)} width={COL_WIDTHS.date} />
                  <Cell value={isRec ? (row.numero || '') : ''} width={COL_WIDTHS.num} color={colors.recette} />
                  <Cell value={!isRec ? (row.numero || '') : ''} width={COL_WIDTHS.num} color={colors.depense} />
                  <Cell value={row.libelle || ''} width={COL_WIDTHS.libelle} color={isRec ? colors.recette : colors.depense} />
                  <Cell value={row.reference || ''} width={COL_WIDTHS.ref} color={colors.textMuted} />
                  <Cell
                    value={isRec ? fmtAmount(row.montant) : ''}
                    width={COL_WIDTHS.montant}
                    align="right"
                    color={colors.recette}
                    bold
                  />
                  <Cell
                    value={!isRec ? fmtAmount(row.montant) : ''}
                    width={COL_WIDTHS.montant}
                    align="right"
                    color={colors.depense}
                    bold
                  />
                  <Cell value={fmtAmount(row._solde)} width={COL_WIDTHS.solde} align="right" color={colors.text} bold />
                  <Cell
                    value={fmtAmount(row._caisseDisplay)}
                    width={COL_WIDTHS.caisse}
                    align="right"
                    color={colors.accentGold}
                  />
                  <Cell
                    value={row._banqueDisplay !== 0 ? fmtAmount(Math.abs(row._banqueEntry)) : ''}
                    width={COL_WIDTHS.banque}
                    align="right"
                    color="#60a5fa"
                  />
                </View>

                {/* Action row when selected */}
                {isSelected && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity onPress={() => onEdit(row)} style={[styles.actionBtn, { backgroundColor: colors.accentGold }]}>
                      <Text style={styles.actionBtnText}>✏️ Modifier</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setDeleteId(row.id)} style={[styles.actionBtn, { backgroundColor: colors.btnDanger }]}>
                      <Text style={[styles.actionBtnText, { color: '#fff' }]}>🗑 Supprimer</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => alert(numberToWords(row.montant))}
                      style={[styles.actionBtn, { backgroundColor: colors.accent }]}
                    >
                      <Text style={[styles.actionBtnText, { color: '#fff' }]}>🔤 En lettres</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {rows.length === 0 && (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyText}>Aucune écriture pour ce mois</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <ConfirmModal
        visible={!!deleteId}
        title="Supprimer l'écriture"
        message="Cette action est irréversible. Confirmer la suppression ?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    paddingVertical: spacing.xs,
  },
  clearBtn: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  clearBtnText: { color: colors.textMuted, fontSize: 16 },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 2,
    borderColor: colors.accent + '60',
  },
  headerCell: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  headerText: {
    color: colors.accentGold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headerSub: {
    color: colors.textMuted,
    fontSize: 9,
    marginTop: 1,
  },
  alignRight: { alignItems: 'flex-end' },
  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border + '40',
  },
  reportRow: {
    backgroundColor: colors.reportBg,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent + '40',
  },
  selectedRow: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  cell: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.border + '30',
  },
  cellText: {
    color: colors.text,
    fontSize: 12,
    fontFamily: 'monospace',
  },
  actionRow: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  actionBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
  },
  actionBtnText: { fontSize: 12, fontWeight: '700', color: '#000' },
  emptyRow: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  emptyText: { color: colors.textFaint, fontSize: 14, fontStyle: 'italic' },
});
