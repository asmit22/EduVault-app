import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView, Platform
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { Input, Button } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function Login() {
  const { signIn } = useAuth()
  const router = useRouter()

  const [form, setForm]         = useState({ email: '', password: '' })
  const [errors, setErrors]     = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPass, setShowPass] = useState(false)

  function validate() {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    return e
  }

  async function handleLogin() {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    setServerError('')
    try {
      await signIn(form.email.trim(), form.password)
      router.replace('/(tabs)')
    } catch (err) {
      setServerError(err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🎓</Text>
          </View>
          <Text style={styles.logoText}>EduVault</Text>
          <Text style={styles.logoSub}>Your college resource hub</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSub}>Sign in to access your resources</Text>

          {serverError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>⚠️  {serverError}</Text>
            </View>
          ) : null}

          <View style={styles.fields}>
            <Input
              label="College Email"
              placeholder="you@college.edu"
              keyboardType="email-address"
              value={form.email}
              onChangeText={v => { setForm(f => ({ ...f, email: v })); setErrors(e => ({ ...e, email: '' })) }}
              error={errors.email}
            />

            <View>
              <Input
                label="Password"
                placeholder="••••••••"
                secureTextEntry={!showPass}
                value={form.password}
                onChangeText={v => { setForm(f => ({ ...f, password: v })); setErrors(e => ({ ...e, password: '' })) }}
                error={errors.password}
              />
              <TouchableOpacity style={styles.showPassBtn} onPress={() => setShowPass(s => !s)}>
                <Text style={styles.showPassText}>{showPass ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <Button label="Sign In" onPress={handleLogin} loading={loading} />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
              <Text style={styles.switchLink}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },

  logoWrap: { alignItems: 'center', marginBottom: spacing.xl },
  logoIcon: {
    width: 72, height: 72, backgroundColor: colors.accentDim,
    borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(245,200,66,0.3)',
  },
  logoEmoji: { fontSize: 34 },
  logoText: {
    fontSize: fontSize.xxl, fontWeight: fontWeight.bold,
    color: colors.accent, letterSpacing: -0.5,
  },
  logoSub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4 },

  card: {
    backgroundColor: colors.bgCard, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.borderLight, padding: spacing.lg,
  },
  cardTitle: {
    fontSize: fontSize.xl, fontWeight: fontWeight.bold,
    color: colors.text, letterSpacing: -0.4,
  },
  cardSub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4, marginBottom: spacing.lg },

  errorBanner: {
    backgroundColor: colors.redDim, borderRadius: radius.md,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
    padding: spacing.md, marginBottom: spacing.md,
  },
  errorBannerText: { color: '#fca5a5', fontSize: fontSize.sm },

  fields: { gap: spacing.md },

  showPassBtn: { position: 'absolute', right: 14, bottom: 13 },
  showPassText: { fontSize: fontSize.sm, color: colors.accent, fontWeight: fontWeight.medium },

  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  switchText: { fontSize: fontSize.sm, color: colors.textMuted },
  switchLink: { fontSize: fontSize.sm, color: colors.accent, fontWeight: fontWeight.semibold },
})
