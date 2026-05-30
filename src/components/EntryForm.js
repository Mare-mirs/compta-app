// EntryForm.js - Form for adding new accounting entries

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { Input, Select, Btn, Divider } from './components';
import { parseDisplayDate, todayDisplay } from '../utils/formatters';
import { useApp } from '../store/store';

const DEFAULT_STATE = {
  date: todayDisplay(),
  numero: '',
  libelle: '',
  reference: '',
  type_op: 'Recette',
  montant: '',
  ventilation: 'Caisse',
  montantCaisse: '',
};

export default function EntryForm({ visible, onClose, prefill = null }) {
  const { actions } = useApp();
  const [form, setForm] = useState(prefill || DEFAULT_STATE);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    setErrors(prev => ({ ...prev, [key]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!form.date || !parseDisplayDate(form.date)) errs.date = 'Date invalide (jj/mm/aaaa)';
    if (!form.libelle.trim()) errs.libelle = 'Libellé requis';
    const mont = parseFloat(form.montant);
    if (isNaN(mont) || mont <= 0) errs.montant = 'Montant invalide';
    if (form.ventilation === 'Partager') {
      const cs = parseFloat(form.montantCaisse);
      if (isNaN(cs) || cs < 0) errs.montantCaisse = 'Montant caisse invalide';
      if (!isNaN(cs) && !isNaN(mont) && cs > mont + 1e-9) errs.montantCaisse = 'Supérieur au total';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const mont = parseFloat(form.montant);
      const date_iso = parseDisplayDate(form.date);
      let caisse_amt, banque_amt;

      if (form.ventilation === 'Caisse') {
        caisse_amt = form.type_op === 'Recette' ? mont : -Math.abs(mont);
        banque_amt = 0;
      } else if (form.ventilation === 'Banque') {
        banque_amt = form.type_op === 'Recette' ? mont : -Math.abs(mont);
        caisse_amt = 0;
      } else {
        const cs = parseFloat(form.montantCaisse) || 0;
        const bs = mont - cs;
        if (form.type_op === 'Recette') {
          caisse_amt = cs; banque_amt = bs;
        } else {
          caisse_amt = -Math.abs(cs); banque_amt = -Math.abs(bs);
        }
      }

      await actions.addEntry({
        date_iso,
        numero: form.numero,
        lib: form.libelle,
        ref: form.reference,
        type_op: form.type_op,
        montant: Math.abs(mont),
        caisse: caisse_amt,
        banque: banque_amt,
      });
      setForm(DEFAULT_STATE);
      onClose();
    } catch (e) {
      setErrors({ general: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>➕ Nouvelle écriture</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeX}>
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>
          </View>
          <Divider />

          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">
            {/* Row 1: Date + Numero */}
            <View style={styles.row}>
              <Input
                label="Date"
                value={form.date}
                onChangeText={(v) => set('date', v)}
                placeholder="jj/mm/aaaa"
                keyboardType="numbers-and-punctuation"
                style={[styles.flex1, errors.date && styles.hasError]}
              />
              <Input
                label="N° Pièce"
                value={form.numero}
                onChangeText={(v) => set('numero', v)}
                placeholder="001"
                style={styles.flex1}
              />
            </View>
            {errors.date && <Text style={styles.errText}>{errors.date}</Text>}

            {/* Libelle */}
            <Input
              label="Libellé *"
              value={form.libelle}
              onChangeText={(v) => set('libelle', v)}
              placeholder="Description de l'opération..."
              style={errors.libelle && styles.hasError}
            />
            {errors.libelle && <Text style={styles.errText}>{errors.libelle}</Text>}

            {/* Ref */}
            <Input
              label="Référence pièce"
              value={form.reference}
              onChangeText={(v) => set('reference', v)}
              placeholder="REF-2024-001"
            />

            {/* Type + Ventilation */}
            <View style={styles.row}>
              <Select
                label="Type"
                value={form.type_op}
                options={['Recette', 'Dépense']}
                onChange={(v) => set('type_op', v)}
                style={styles.flex1}
              />
              <Select
                label="Ventilation"
                value={form.ventilation}
                options={['Caisse', 'Banque', 'Partager']}
                onChange={(v) => set('ventilation', v)}
                style={styles.flex1}
              />
            </View>

            {/* Montant */}
            <View style={styles.row}>
              <Input
                label="Montant *"
                value={form.montant}
                onChangeText={(v) => set('montant', v)}
                keyboardType="numeric"
                placeholder="0"
                style={[styles.flex1, errors.montant && styles.hasError]}
              />
              {form.ventilation === 'Partager' && (
                <Input
                  label="Dont Caisse"
                  value={form.montantCaisse}
                  onChangeText={(v) => set('montantCaisse', v)}
                  keyboardType="numeric"
                  placeholder="0"
                  style={[styles.flex1, errors.montantCaisse && styles.hasError]}
                />
              )}
            </View>
            {errors.montant && <Text style={styles.errText}>{errors.montant}</Text>}
            {errors.montantCaisse && <Text style={styles.errText}>{errors.montantCaisse}</Text>}

            {/* Type indicator */}
            <View style={[styles.typeIndicator, form.type_op === 'Recette' ? styles.typeRecette : styles.typeDepense]}>
              <Text style={[styles.typeIndicatorText, { color: form.type_op === 'Recette' ? colors.recette : colors.depense }]}>
                {form.type_op === 'Recette' ? '▲ RECETTE' : '▼ DÉPENSE'}
                {form.montant ? `  —  ${parseFloat(form.montant) || 0} FCFA` : ''}
              </Text>
            </View>

            {errors.general && <Text style={styles.errText}>{errors.general}</Text>}
          </ScrollView>

          <View style={styles.footer}>
            <Btn label="Annuler" onPress={onClose} color={colors.surface} style={{ flex: 1, marginRight: spacing.sm }} />
            <Btn
              label={saving ? "Enregistrement..." : "✓ Enregistrer"}
              onPress={handleSave}
              color={form.type_op === 'Recette' ? colors.recette : colors.depense}
              textColor="#000"
              style={{ flex: 2 }}
            />
          </View>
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
    maxHeight: '90%',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  closeX: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeXText: { color: colors.textMuted, fontSize: 16 },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex1: { flex: 1 },
  hasError: { borderColor: colors.btnDanger + '80' },
  errText: {
    color: colors.depense,
    fontSize: 11,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  typeIndicator: {
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  typeRecette: { backgroundColor: colors.recetteBg, borderColor: colors.recette + '40' },
  typeDepense: { backgroundColor: colors.depenseBg, borderColor: colors.depense + '40' },
  typeIndicatorText: { fontWeight: '800', letterSpacing: 1, fontSize: 13 },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
