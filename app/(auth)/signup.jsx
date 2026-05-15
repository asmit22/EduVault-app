import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { Input, Button } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function Signup() {
  const { signUp } = useAuth()
  const router = useRouter()

  const [form, setForm] = useState({ fullName: '', rollNumber: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function set(field) {
    return v => {
      setForm(f => ({ ...f, [field]: v }))
      setErrors(e => ({ ...e, [field]: '' }))
    }
  }

  function validate() {
    const e = {}
    if (!form.fullName.trim()) e.fullName = 'Full name is required'
    if (!form.rollNumber.trim()) e.rollNumber = 'Roll number is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 8) e.password = 'At least 8 characters'
    else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(form.password)) e.password = 'Needs 1 uppercase & 1 number'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    return e
  }

  async function handleSignup() {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    setServerError('')
    try {
      await signUp(form.email.trim(), form.password, form.fullName.trim(), form.rollNumber.trim())
      setDone(true)
    } catch (err) {
      setServerError(err.message || 'Signup failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <View style={styles.doneWrap}>
        <View style={styles.doneIcon}><Text style={{ fontSize: 36 }}>✉️</Text></View>
        <Text style={styles.doneTitle}>Check your email</Text>
        <Text style={styles.doneSub}>
          We sent a confirmation link to{'\n'}
          <Text style={{ color: colors.accent }}>{form.email}</Text>
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.replace('/(auth)/login')}>
          <Text style={styles.doneBtnText}>Back to Sign In</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Join your college's resource hub</Text>
        </View>

        <View style={styles.card}>
          {serverError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>⚠️  {serverError}</Text>
            </View>
          ) : null}

          <View style={styles.fields}>
            <View style={styles.row}>
              <Input label="Full Name" placeholder="John Doe" value={form.fullName} onChangeText={set('fullName')} error={errors.fullName} style={{ flex: 1 }} />
              <Input label="Roll No." placeholder="21CS001" value={form.rollNumber} onChangeText={set('rollNumber')} error={errors.rollNumber} style={{ flex: 1 }} />
            </View>
            <Input label="College Email" placeholder="you@college.edu" keyboardType="email-address" value={form.email} onChangeText={set('email')} error={errors.email} />
            <Input label="Password" placeholder="Min 8 chars, 1 uppercase, 1 number" secureTextEntry value={form.password} onChangeText={set('password')} error={errors.password} />
            <Input label="Confirm Password" placeholder="••••••••" secureTextEntry value={form.confirm} onChangeText={set('confirm')} error={errors.confirm} />
            <Button label="Create Account" onPress={handleSignup} loading={loading} />
          </View>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.switchLink}>Sign in</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: spacing.xxl },

  header: { marginBottom: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, letterSpacing: -0.5 },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4 },

  card: {
    backgroundColor: colors.bgCard, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.borderLight, padding: spacing.lg,
    marginBottom: spacing.lg,
  },

  errorBanner: {
    backgroundColor: colors.redDim, borderRadius: radius.md,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
    padding: spacing.md, marginBottom: spacing.md,
  },
  errorBannerText: { color: '#fca5a5', fontSize: fontSize.sm },

  fields: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },

  switchRow: { flexDirection: 'row', justifyContent: 'center' },
  switchText: { fontSize: fontSize.sm, color: colors.textMuted },
  switchLink: { fontSize: fontSize.sm, color: colors.accent, fontWeight: fontWeight.semibold },

  doneWrap: {
    flex: 1, backgroundColor: colors.bg,
    alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md,
  },
  doneIcon: {
    width: 80, height: 80, backgroundColor: colors.greenDim,
    borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center',
  },
  doneTitle: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text },
  doneSub: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center', lineHeight: 24 },
  doneBtn: {
    marginTop: spacing.md, backgroundColor: colors.accent,
    paddingVertical: 13, paddingHorizontal: 32, borderRadius: radius.md,
  },
  doneBtnText: { color: '#09090e', fontWeight: fontWeight.bold, fontSize: fontSize.md },
})
