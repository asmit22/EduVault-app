import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Switch
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function Profile() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const name      = profile?.full_name   || '—'
  const initial   = name[0]?.toUpperCase() || '?'
  const email     = user?.email          || '—'
  const roll      = profile?.roll_number || '—'
  const role      = profile?.role        || 'student'
  const joinedRaw = profile?.created_at  || user?.created_at
  const joined    = joinedRaw
    ? new Date(joinedRaw).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          setSigningOut(true)
          await signOut()
          router.replace('/(auth)/login')
        }
      }
    ])
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* Avatar section */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.profileName}>{name}</Text>
        <Text style={styles.profileEmail}>{email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{isAdmin ? '⭐ Admin' : '🎓 Student'}</Text>
        </View>
      </View>

      {/* Info cards */}
      <View style={styles.infoCard}>
        <InfoRow label="Full Name"    value={name} />
        <Divider />
        <InfoRow label="Roll Number"  value={roll} />
        <Divider />
        <InfoRow label="Email"        value={email} />
        <Divider />
        <InfoRow label="Role"         value={role.charAt(0).toUpperCase() + role.slice(1)} />
        <Divider />
        <InfoRow label="Member Since" value={joined} />
      </View>

      {/* Admin section */}
      {isAdmin && (
        <>
          <Text style={styles.sectionLabel}>Admin Tools</Text>
          <View style={styles.menuCard}>
            <MenuRow
              emoji="⚙️"
              label="Upload Resources"
              sub="Add papers & notes"
              onPress={() => router.push('/admin')}
            />
            <Divider />
            <MenuRow
              emoji="👥"
              label="Manage Users"
              sub="Promote or demote members"
              onPress={() => router.push('/admin/users')}
            />
          </View>
        </>
      )}

      {/* Quick links */}
      <Text style={styles.sectionLabel}>Browse</Text>
      <View style={styles.menuCard}>
        <MenuRow emoji="📄" label="Question Papers" sub="All semesters" onPress={() => router.push('/(tabs)/papers')} />
        <Divider />
        <MenuRow emoji="📚" label="Notes" sub="Subject-wise" onPress={() => router.push('/(tabs)/notes')} />
      </View>

      {/* Sign out */}
      <TouchableOpacity
        style={styles.signOutBtn}
        onPress={handleSignOut}
        disabled={signingOut}
        activeOpacity={0.8}
      >
        <Text style={styles.signOutText}>{signingOut ? 'Signing out...' : '🚪  Sign Out'}</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>EduVault · For educational use only</Text>
    </ScrollView>
  )
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  )
}

function MenuRow({ emoji, label, sub, onPress }) {
  return (
    <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.menuEmoji}>{emoji}</Text>
      <View style={styles.menuText}>
        <Text style={styles.menuLabel}>{label}</Text>
        {sub && <Text style={styles.menuSub}>{sub}</Text>}
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  )
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: spacing.md }} />
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 60, gap: spacing.md },

  avatarSection: { alignItems: 'center', paddingVertical: spacing.xl, gap: 8 },
  avatar: {
    width: 88, height: 88, backgroundColor: colors.accentDim,
    borderRadius: radius.full, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(245,200,66,0.4)',
  },
  avatarText: { fontSize: 36, fontWeight: fontWeight.bold, color: colors.accent },
  profileName: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text, letterSpacing: -0.3 },
  profileEmail: { fontSize: fontSize.sm, color: colors.textMuted },
  roleBadge: {
    backgroundColor: colors.accentDim, borderRadius: radius.full,
    borderWidth: 1, borderColor: 'rgba(245,200,66,0.3)',
    paddingHorizontal: 14, paddingVertical: 5, marginTop: 4,
  },
  roleText: { fontSize: fontSize.sm, color: colors.accent, fontWeight: fontWeight.semibold },

  sectionLabel: {
    fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.textMuted,
    letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 8,
  },

  infoCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: spacing.md,
  },
  infoLabel: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium },
  infoValue: { fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.semibold, maxWidth: '60%' },

  menuCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md, gap: spacing.md,
  },
  menuEmoji: { fontSize: 22, width: 32 },
  menuText: { flex: 1 },
  menuLabel: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  menuSub: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  menuArrow: { fontSize: 22, color: colors.textFaint },

  signOutBtn: {
    backgroundColor: colors.redDim, borderRadius: radius.lg,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
    padding: spacing.md, alignItems: 'center', marginTop: 8,
  },
  signOutText: { fontSize: fontSize.md, color: colors.red, fontWeight: fontWeight.semibold },

  footer: { textAlign: 'center', fontSize: fontSize.xs, color: colors.textFaint, marginTop: 8 },
})
