import {
  View, Text, TouchableOpacity, TextInput,
  ActivityIndicator, StyleSheet, Animated
} from 'react-native'
import { colors, spacing, radius, fontSize, fontWeight } from '../../constants/theme'

// ─── Button ───────────────────────────────────────────────────
export function Button({ label, onPress, variant = 'primary', loading = false, disabled, style }) {
  const bg = {
    primary:   colors.accent,
    secondary: colors.bgCard2,
    outline:   'transparent',
    ghost:     'transparent',
    danger:    colors.redDim,
  }[variant]

  const textColor = {
    primary:   '#09090e',
    secondary: colors.text,
    outline:   colors.text,
    ghost:     colors.textMuted,
    danger:    colors.red,
  }[variant]

  const borderColor = {
    outline: colors.borderLight,
    danger:  'rgba(239,68,68,0.3)',
  }[variant]

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: bg, borderColor: borderColor || 'transparent', borderWidth: borderColor ? 1 : 0 },
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
    >
      {loading
        ? <ActivityIndicator size="small" color={textColor} />
        : <Text style={[styles.btnText, { color: textColor }]}>{label}</Text>
      }
    </TouchableOpacity>
  )
}

// ─── Input ────────────────────────────────────────────────────
export function Input({ label, error, secureTextEntry, style, ...props }) {
  return (
    <View style={[styles.fieldWrap, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor={colors.textFaint}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  )
}

// ─── Card ─────────────────────────────────────────────────────
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>
}

// ─── Badge ────────────────────────────────────────────────────
export function Badge({ label, variant = 'default' }) {
  const configs = {
    default: { bg: colors.bgCard2,   text: colors.textMuted,  border: colors.borderLight },
    blue:    { bg: colors.blueDim,   text: '#93c5fd',         border: 'rgba(59,130,246,0.3)' },
    purple:  { bg: colors.purpleDim, text: '#d8b4fe',         border: 'rgba(168,85,247,0.3)' },
    green:   { bg: colors.greenDim,  text: '#86efac',         border: 'rgba(34,197,94,0.3)' },
    amber:   { bg: colors.accentDim, text: colors.accent,     border: 'rgba(245,200,66,0.3)' },
  }
  const c = configs[variant] || configs.default
  return (
    <View style={[styles.badge, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{label}</Text>
    </View>
  )
}

// ─── Section Header ───────────────────────────────────────────
export function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  )
}

// ─── Empty State ──────────────────────────────────────────────
export function EmptyState({ icon, title, description }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {description && <Text style={styles.emptyDesc}>{description}</Text>}
    </View>
  )
}

// ─── Skeleton ─────────────────────────────────────────────────
export function Skeleton({ width, height, style }) {
  return (
    <View style={[
      styles.skeleton,
      { width: width || '100%', height: height || 16 },
      style,
    ]} />
  )
}

// ─── Divider ──────────────────────────────────────────────────
export function Divider({ style }) {
  return <View style={[styles.divider, style]} />
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 13, paddingHorizontal: 20,
    borderRadius: radius.md, alignItems: 'center',
    justifyContent: 'center', flexDirection: 'row', gap: 8,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, letterSpacing: -0.2 },

  fieldWrap: { gap: 6 },
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textMuted },
  input: {
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderLight,
    borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14,
    color: colors.text, fontSize: fontSize.md,
  },
  inputError: { borderColor: colors.red },
  errorText: { fontSize: fontSize.xs, color: colors.red, marginTop: 2 },

  card: {
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.md,
  },

  badge: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full,
    borderWidth: 1, alignSelf: 'flex-start',
  },
  badgeText: { fontSize: fontSize.xs, fontWeight: fontWeight.bold, letterSpacing: 0.4, textTransform: 'uppercase' },

  sectionHeader: { marginBottom: spacing.md },
  sectionTitle: {
    fontSize: fontSize.xl, fontWeight: fontWeight.bold,
    color: colors.text, letterSpacing: -0.5,
  },
  sectionSubtitle: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4 },

  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIcon: { fontSize: 40 },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.text },
  emptyDesc: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },

  skeleton: {
    backgroundColor: colors.bgCard2, borderRadius: radius.sm,
  },

  divider: { height: 1, backgroundColor: colors.border },
})
