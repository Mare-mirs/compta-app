// components.js - Shared UI components

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Modal, ScrollView, Platform
} from 'react-native';
import { colors, spacing, radius, shadow } from '../utils/theme';

// ─── Button ─────────────────────────────────────────────────────────────────
export const Btn = ({ label, onPress, color = colors.btnPrimary, textColor = '#fff', style, small, icon }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.75}
    style={[styles.btn, { backgroundColor: color }, small && styles.btnSmall, style]}
  >
    {icon ? <Text style={[styles.btnText, { color: textColor }, small && styles.btnTextSmall]}>{icon} {label}</Text>
           : <Text style={[styles.btnText, { color: textColor }, small && styles.btnTextSmall]}>{label}</Text>}
  </TouchableOpacity>
);

// ─── Input ──────────────────────────────────────────────────────────────────
export const Input = ({ label, value, onChangeText, placeholder, keyboardType, multiline, style, editable = true }) => (
  <View style={[styles.inputWrap, style]}>
    {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder || ''}
      placeholderTextColor={colors.textFaint}
      keyboardType={keyboardType || 'default'}
      multiline={multiline}
      editable={editable}
      style={[
        styles.input,
        !editable && { opacity: 0.5 },
        multiline && { height: 72, textAlignVertical: 'top' },
      ]}
    />
  </View>
);

// ─── Select / Picker ─────────────────────────────────────────────────────────
export const Select = ({ label, value, options, onChange, style }) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.inputWrap, style]}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <TouchableOpacity
        style={styles.select}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.selectText}>{value || 'Sélectionner'}</Text>
        <Text style={styles.selectArrow}>▾</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setOpen(false)} activeOpacity={1}>
          <View style={styles.dropdown}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[styles.dropdownItem, opt === value && styles.dropdownItemActive]}
                onPress={() => { onChange(opt); setOpen(false); }}
              >
                <Text style={[styles.dropdownText, opt === value && styles.dropdownTextActive]}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// ─── Card ────────────────────────────────────────────────────────────────────
export const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// ─── Badge ───────────────────────────────────────────────────────────────────
export const Badge = ({ label, color = colors.accent }) => (
  <View style={[styles.badge, { borderColor: color }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

// ─── SectionHeader ───────────────────────────────────────────────────────────
export const SectionHeader = ({ title, subtitle }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
  </View>
);

// ─── LoadingOverlay ──────────────────────────────────────────────────────────
export const LoadingOverlay = ({ visible }) => {
  if (!visible) return null;
  return (
    <View style={styles.loadingOverlay}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
};

// ─── ConfirmModal ─────────────────────────────────────────────────────────────
export const ConfirmModal = ({ visible, title, message, onConfirm, onCancel }) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.modalOverlay}>
      <View style={styles.confirmBox}>
        <Text style={styles.confirmTitle}>{title}</Text>
        <Text style={styles.confirmMsg}>{message}</Text>
        <View style={styles.confirmBtns}>
          <Btn label="Annuler" onPress={onCancel} color={colors.surface} style={{ flex: 1, marginRight: spacing.sm }} />
          <Btn label="Confirmer" onPress={onConfirm} color={colors.btnDanger} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  </Modal>
);

// ─── Divider ─────────────────────────────────────────────────────────────────
export const Divider = ({ style }) => <View style={[styles.divider, style]} />;

const styles = StyleSheet.create({
  btn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.sm,
  },
  btnSmall: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  btnTextSmall: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputWrap: { marginBottom: spacing.md },
  inputLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    color: colors.text,
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  select: {
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: { color: colors.text, fontSize: 14 },
  selectArrow: { color: colors.textMuted, fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdown: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    minWidth: 200,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  dropdownItemActive: { backgroundColor: colors.accent + '33' },
  dropdownText: { color: colors.text, fontSize: 14 },
  dropdownTextActive: { color: colors.accentLight, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  },
  badge: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  sectionHeader: { marginBottom: spacing.md },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  confirmBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: 320,
    borderWidth: 1,
    borderColor: colors.border,
  },
  confirmTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  confirmMsg: {
    color: colors.textMuted,
    fontSize: 14,
    marginBottom: spacing.lg,
  },
  confirmBtns: { flexDirection: 'row' },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
