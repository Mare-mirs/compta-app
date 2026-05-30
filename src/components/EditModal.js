// EditModal.js - Modal to edit an existing entry

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity
} from 'react-native';
import { colors, spacing, radius } from '../utils/theme';
import { Input, Select, Btn, Divider } from './components';
import { isoToDisplay, parseDisplayDate } from '../utils/formatters';
import { useApp } from '../store/store';

export default function EditModal({ visible, entry, onClose }) {
  const { actions } = useApp();
  const [form, setForm] = useState({
    date: '', numero: '', libelle: '', reference: '',
    type_op: 'Recette', montant: '', caisse: '', banque: ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (entry) {
      setForm({
        date: isoToDisplay(entry.date),
        numero: entry.numero || '',
        libelle: entry.libelle || '',
        reference: entry.reference || '',
        type_op: entry.type_op || 'Recette',
        montant: String(entry.montant || ''),
        caisse: String(entry.caisse || ''),
        banque: String(entry.banque || ''),
      });
      setErrors({});
    }
  }, [entry]);

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(p => ({ ...p, [k]: null }));
  };

  const validate = () => {
    const errs = {};
    if (!parseDisplayDate(form.date)) errs.date = 'Date invalide';
    const mont = parseFloat(form.montant);
    if (isNaN(mont) || mont <= 0) errs.montant = 'Montant invalide';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await actions.editEntry(entry.id, {
        date_iso: parseDisplayDate(form.date),
        numero: form.numero,
        lib: form.libelle,
        ref: form.reference,
        type_op: form.type_op,
        montant: parseFloat(form.montant),
        caisse: parseFloat(form.caisse) || 0,
        banque: parseFloat(form.banque) || 0,
      });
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
          <View style={styles.header}>
            <Text style={styles.title}>✏️ Modifier l'écriture</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeX}>
              <Text style={styles.closeXText}>✕</Text>
            </TouchableOpacity>
          </View>
          <Divider />
          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">

            <View style={styles.row}>
              <Input
                label="Date"
                value={form.date}
                onChangeText={(v) => set('date', v)}
                placeholder="jj/mm/aaaa"
                style={styles.flex1}
              />
              <Input
                label="N° Pièce"
                value={form.numero}
                onChangeText={(v) => set('numero', v)}
                style={styles.flex1}
              />
            </View>
            {errors.date && <Text style={styles.err}>{errors.date}</Text>}

            <Input
              label="Libellé"
              value={form.libelle}
              onChangeText={(v) => set('libelle', v)}
            />

            <Input
              label="Référence"
              value={form.reference}
              onChangeText={(v) => set('reference', v)}
            />

            <Select
              label="Type"
              value={form.type_op}
              options={['Recette', 'Dépense']}
              onChange={(v) => set('type_op', v)}
            />

            <View style={styles.row}>
              <Input
                label="Montant"
                value={form.montant}
                onChangeText={(v) => set('montant', v)}
                keyboardType="numeric"
                style={styles.flex1}
              />
              <Input
                label="Caisse (signé)"
                value={form.caisse}
                onChangeText={(v) => set('caisse', v)}
                keyboardType="numeric"
                style={styles.flex1}
              />
              <Input
                label="Banque (signé)"
                value={form.banque}
                onChangeText={(v) => set('banque', v)}
                keyboardType="numeric"
                style={styles.flex1}
              />
            </View>
            {errors.montant && <Text style={styles.err}>{errors.montant}</Text>}
            {errors.general && <Text style={styles.err}>{errors.general}</Text>}

            {/* Info note */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                ℹ️  Caisse et Banque sont signés (+/-). Un montant négatif représente une dépense.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Btn label="Annuler" onPress={onClose} color={colors.bg} style={{ flex: 1, marginRight: spacing.sm }} />
            <Btn
              label={saving ? 'Enregistrement...' : '✓ Enregistrer'}
              onPress={handleSave}
              color={colors.accentGold}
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
    maxHeight: '85%',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { color: colors.text, fontSize: 17, fontWeight: '800' },
  closeX: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  closeXText: { color: colors.textMuted, fontSize: 16 },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex1: { flex: 1 },
  err: { color: colors.depense, fontSize: 11, marginTop: -spacing.sm, marginBottom: spacing.sm },
  infoBox: {
    backgroundColor: colors.bg,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  infoText: { color: colors.textMuted, fontSize: 12 },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
