// ExportScreen.js - Récapitulatif avec export Word/PDF/Excel

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Share,
  Modal, Platform, Alert
} from 'react-native';
import { colors, spacing, radius, shadow } from '../utils/theme';
import { fmtAmount, numberToWords, isoToDisplay, MONTHS_FR } from '../utils/formatters';
import { useApp } from '../store/store';

// Generates HTML for export (Word / PDF base)
const generateHTML = (title, state, rows, computed) => {
  const { initialCaisse, initialBanque } = computed;
  const { totalRecettes, totalDepenses, solde, reste } = computed;

  const rowsHTML = rows.map((row, i) => {
    const isRec = row.type_op === 'Recette';
    const bg = i % 2 === 0 ? '#1a1a2e' : '#16213e';
    const amtColor = isRec ? '#4ade80' : '#f87171';
    return `
      <tr style="background:${bg};">
        <td>${isoToDisplay(row.date)}</td>
        <td>${isRec ? (row.numero || '') : ''}</td>
        <td>${!isRec ? (row.numero || '') : ''}</td>
        <td style="text-align:left;max-width:200px;">${row.libelle || ''}</td>
        <td>${row.reference || ''}</td>
        <td style="color:#4ade80;text-align:right;">${isRec ? fmtAmount(row.montant) : ''}</td>
        <td style="color:#f87171;text-align:right;">${!isRec ? fmtAmount(row.montant) : ''}</td>
        <td style="font-weight:bold;text-align:right;">${fmtAmount(row._solde)}</td>
        <td style="color:#f5c842;text-align:right;">${fmtAmount(row._caisseDisplay)}</td>
        <td style="color:#60a5fa;text-align:right;">${row._banqueEntry !== 0 ? fmtAmount(Math.abs(row._banqueEntry)) : ''}</td>
      </tr>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0f0f14; color: #e8e8f0; font-family: 'IBM Plex Mono', monospace; padding: 24px; }
  h1 { color: #6c63ff; font-size: 22px; letter-spacing: 3px; text-align: center; margin-bottom: 8px; }
  h2 { color: #8080a0; font-size: 12px; letter-spacing: 2px; text-align: center; margin-bottom: 24px; }
  .summary { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-bottom: 32px; }
  .stat { background: #1a1a24; border: 1px solid #2a2a3a; border-radius: 10px; padding: 16px 24px; text-align: center; }
  .stat-label { color: #8080a0; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; }
  .stat-value { font-size: 22px; font-weight: 700; margin-top: 4px; }
  .stat-words { font-size: 11px; color: #50506a; margin-top: 6px; font-style: italic; max-width: 200px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  thead { background: #1e1e2e; }
  th { padding: 10px 8px; color: #f5c842; font-size: 10px; letter-spacing: 1px; text-transform: uppercase; border-bottom: 2px solid #6c63ff44; text-align: left; }
  td { padding: 8px; border-bottom: 1px solid #2a2a3a22; }
  .report-row { background: #6c63ff22 !important; font-style: italic; }
  .total-row { background: #1e1e2e; font-weight: 700; border-top: 2px solid #f5c842; }
  .footer { margin-top: 32px; text-align: center; color: #50506a; font-size: 11px; }
</style>
</head>
<body>
<h1>📘 ${title}</h1>
<h2>ÉTAT RÉCAPITULATIF DE GESTION</h2>

<div class="summary">
  <div class="stat">
    <div class="stat-label">Solde courant</div>
    <div class="stat-value" style="color:#6c63ff;">${fmtAmount(solde)}</div>
    <div class="stat-words">${numberToWords(solde)}</div>
  </div>
  <div class="stat">
    <div class="stat-label">Total Recettes</div>
    <div class="stat-value" style="color:#4ade80;">${fmtAmount(totalRecettes)}</div>
    <div class="stat-words">${numberToWords(totalRecettes)}</div>
  </div>
  <div class="stat">
    <div class="stat-label">Total Dépenses</div>
    <div class="stat-value" style="color:#f87171;">${fmtAmount(totalDepenses)}</div>
    <div class="stat-words">${numberToWords(totalDepenses)}</div>
  </div>
  <div class="stat">
    <div class="stat-label">Reste</div>
    <div class="stat-value" style="color:${reste >= 0 ? '#4ade80' : '#f87171'};">${fmtAmount(reste)}</div>
    <div class="stat-words">${numberToWords(reste)}</div>
  </div>
  <div class="stat">
    <div class="stat-label">Solde initial Caisse</div>
    <div class="stat-value" style="color:#f5c842;">${fmtAmount(initialCaisse)}</div>
    <div class="stat-words">${numberToWords(initialCaisse)}</div>
  </div>
  <div class="stat">
    <div class="stat-label">Solde initial Banque</div>
    <div class="stat-value" style="color:#60a5fa;">${fmtAmount(initialBanque)}</div>
    <div class="stat-words">${numberToWords(initialBanque)}</div>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Date</th>
      <th>N° Rec.</th>
      <th>N° Dép.</th>
      <th>Libellé</th>
      <th>Réf. Pièce</th>
      <th style="text-align:right;">Recette</th>
      <th style="text-align:right;">Dépense</th>
      <th style="text-align:right;">Solde</th>
      <th style="text-align:right;">Caisse</th>
      <th style="text-align:right;">Banque</th>
    </tr>
  </thead>
  <tbody>
    <tr class="report-row">
      <td>—</td><td></td><td></td>
      <td>Report : Solde initial</td>
      <td>—</td>
      <td></td><td></td>
      <td style="text-align:right;color:#6c63ff;font-weight:700;">${fmtAmount(initialCaisse)}</td>
      <td style="text-align:right;color:#f5c842;">${fmtAmount(initialCaisse - initialBanque)}</td>
      <td style="text-align:right;color:#60a5fa;">${fmtAmount(initialBanque)}</td>
    </tr>
    ${rowsHTML}
    <tr class="total-row">
      <td colspan="5" style="text-align:right;color:#f5c842;">TOTAUX</td>
      <td style="color:#4ade80;text-align:right;">${fmtAmount(totalRecettes)}</td>
      <td style="color:#f87171;text-align:right;">${fmtAmount(totalDepenses)}</td>
      <td style="text-align:right;color:#6c63ff;">${fmtAmount(solde)}</td>
      <td></td>
      <td></td>
    </tr>
  </tbody>
</table>

<div class="footer">
  <p>Document généré le ${new Date().toLocaleDateString('fr-FR', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
  <p style="margin-top:4px;">Logiciel de comptabilité • Toutes les valeurs en FCFA</p>
</div>
</body>
</html>`;
};

// CSV generator
const generateCSV = (rows, computed, state) => {
  const { initialCaisse, initialBanque, totalRecettes, totalDepenses, solde, reste } = computed;
  const lines = [
    `"BILAN ${MONTHS_FR[state.curMonth - 1].toUpperCase()} ${state.curYear}"`,
    '',
    `"Solde initial Caisse";"${fmtAmount(initialCaisse)}";"${numberToWords(initialCaisse)}"`,
    `"Solde initial Banque";"${fmtAmount(initialBanque)}";"${numberToWords(initialBanque)}"`,
    `"Total Recettes";"${fmtAmount(totalRecettes)}";"${numberToWords(totalRecettes)}"`,
    `"Total Dépenses";"${fmtAmount(totalDepenses)}";"${numberToWords(totalDepenses)}"`,
    `"Solde courant";"${fmtAmount(solde)}";"${numberToWords(solde)}"`,
    `"Reste";"${fmtAmount(reste)}";"${numberToWords(reste)}"`,
    '',
    '"Date";"N° Rec";"N° Dép";"Libellé";"Référence";"Recette";"Dépense";"Solde";"Caisse";"Banque"',
    `"--";"";"";"Report: Solde initial";"--";"";"";${fmtAmount(initialCaisse)};${fmtAmount(initialCaisse - initialBanque)};${fmtAmount(initialBanque)}`,
    ...rows.map(row => {
      const isRec = row.type_op === 'Recette';
      return [
        `"${isoToDisplay(row.date)}"`,
        `"${isRec ? (row.numero || '') : ''}"`,
        `"${!isRec ? (row.numero || '') : ''}"`,
        `"${(row.libelle || '').replace(/"/g, '""')}"`,
        `"${row.reference || ''}"`,
        isRec ? fmtAmount(row.montant) : '',
        !isRec ? fmtAmount(row.montant) : '',
        fmtAmount(row._solde),
        fmtAmount(row._caisseDisplay),
        row._banqueEntry !== 0 ? fmtAmount(Math.abs(row._banqueEntry)) : '',
      ].join(';');
    }),
  ];
  return lines.join('\n');
};

export default function ExportScreen({ visible, onClose, computed }) {
  const { state } = useApp();
  const { rows } = computed;
  const monthName = MONTHS_FR[state.curMonth - 1];
  const title = `BILAN ${monthName.toUpperCase()} ${state.curYear}`;

  const handleShareHTML = async (mode) => {
    const html = generateHTML(title, state, rows, computed);
    try {
      await Share.share({
        title: `${title} — ${mode}`,
        message: mode === 'CSV' ? generateCSV(rows, computed, state) : html,
      });
    } catch (e) {
      Alert.alert('Erreur', e.message);
    }
  };

  const { totalRecettes, totalDepenses, solde, reste, initialCaisse, initialBanque } = computed;

  const stats = [
    { label: 'Solde initial Caisse', value: initialCaisse, color: colors.accentGold },
    { label: 'Solde initial Banque', value: initialBanque, color: '#60a5fa' },
    { label: 'Total Recettes', value: totalRecettes, color: colors.recette },
    { label: 'Total Dépenses', value: totalDepenses, color: colors.depense },
    { label: 'Solde courant', value: solde, color: colors.accent },
    { label: 'Reste (Rec. - Dép.)', value: reste, color: reste >= 0 ? colors.recette : colors.depense },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>📊 Récapitulatif</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeX}>
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>{title}</Text>

          <ScrollView style={styles.body}>
            {/* Stats */}
            {stats.map((s) => (
              <View key={s.label} style={styles.statRow}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <View style={styles.statRight}>
                  <Text style={[styles.statValue, { color: s.color }]}>{fmtAmount(s.value)}</Text>
                  <Text style={styles.statWords}>{numberToWords(s.value)}</Text>
                </View>
              </View>
            ))}

            {/* Divider */}
            <View style={styles.divider} />

            {/* Export buttons */}
            <Text style={styles.exportTitle}>EXPORTER LE BILAN</Text>
            <Text style={styles.exportNote}>
              Sélectionnez un format. Le fichier s'ouvre avec l'application correspondante sur votre appareil.
            </Text>

            <TouchableOpacity
              style={[styles.exportBtn, { borderColor: '#f5c842' }]}
              onPress={() => handleShareHTML('HTML/Word')}
              activeOpacity={0.8}
            >
              <Text style={styles.exportBtnIcon}>📄</Text>
              <View style={styles.exportBtnInfo}>
                <Text style={[styles.exportBtnLabel, { color: '#f5c842' }]}>Exporter en HTML / Word</Text>
                <Text style={styles.exportBtnDesc}>Partagez le fichier HTML — ouvrez-le dans Word ou un navigateur</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportBtn, { borderColor: colors.depense }]}
              onPress={() => handleShareHTML('PDF')}
              activeOpacity={0.8}
            >
              <Text style={styles.exportBtnIcon}>📑</Text>
              <View style={styles.exportBtnInfo}>
                <Text style={[styles.exportBtnLabel, { color: colors.depense }]}>Exporter en PDF</Text>
                <Text style={styles.exportBtnDesc}>Partagez le HTML — imprimez/enregistrez en PDF depuis le navigateur</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.exportBtn, { borderColor: colors.recette }]}
              onPress={() => handleShareHTML('CSV')}
              activeOpacity={0.8}
            >
              <Text style={styles.exportBtnIcon}>📊</Text>
              <View style={styles.exportBtnInfo}>
                <Text style={[styles.exportBtnLabel, { color: colors.recette }]}>Exporter en CSV / Excel</Text>
                <Text style={styles.exportBtnDesc}>Fichier CSV compatible Excel, LibreOffice Calc, Google Sheets</Text>
              </View>
            </TouchableOpacity>

            {/* Note about Snack */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>ℹ️  Note d'exportation</Text>
              <Text style={styles.infoText}>
                Sur mobile (Expo/Snack), les exports utilisent le partage natif. Pour générer de vrais fichiers .docx/.xlsx, intégrez les librairies{' '}
                <Text style={{ color: colors.accent }}>docx</Text> et{' '}
                <Text style={{ color: colors.accent }}>xlsx</Text> dans un projet Expo complet hors Snack.
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  closeX: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  closeXText: { color: colors.textMuted, fontSize: 16 },
  subtitle: {
    color: colors.accent,
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 2,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  body: { paddingHorizontal: spacing.lg },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statLabel: { color: colors.textMuted, fontSize: 13, flex: 1 },
  statRight: { alignItems: 'flex-end', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800', fontFamily: 'monospace' },
  statWords: { color: colors.textFaint, fontSize: 10, fontStyle: 'italic', textAlign: 'right', marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xl },
  exportTitle: {
    color: colors.accentGold,
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  exportNote: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: spacing.lg,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  exportBtnIcon: { fontSize: 28 },
  exportBtnInfo: { flex: 1 },
  exportBtnLabel: { fontWeight: '800', fontSize: 14, marginBottom: 3 },
  exportBtnDesc: { color: colors.textMuted, fontSize: 11 },
  infoBox: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.xxl,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  infoTitle: { color: colors.accent, fontWeight: '700', fontSize: 13, marginBottom: spacing.sm },
  infoText: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
});
