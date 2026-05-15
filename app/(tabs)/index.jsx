import { ScrollView, View, Text, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSemesters, useQuestionPapers, useNotes } from '../../hooks/useData'
import { Card, Skeleton } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function Dashboard() {
  const { profile, user, isAdmin } = useAuth()
  const router = useRouter()
  const [refreshing, setRefreshing] = useState(false)

  const { semesters, loading: semLoad } = useSemesters()
  const { papers } = useQuestionPapers()
  const { notes }  = useNotes()

  const name = profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Student'

  function getGreeting() {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  async function onRefresh() {
    setRefreshing(true)
    setTimeout(() => setRefreshing(false), 1000)
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()},</Text>
          <Text style={styles.name}>{name} 👋</Text>
        </View>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarText}>{name[0].toUpperCase()}</Text>
          {isAdmin && <View style={styles.adminDot} />}
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        {[
          { label: 'Semesters', value: semesters.length, emoji: '📅', color: colors.indigo },
          { label: 'Papers',    value: papers.length,    emoji: '📄', color: colors.purple },
          { label: 'Notes',     value: notes.length,     emoji: '📚', color: colors.accent },
        ].map(({ label, value, emoji, color }) => (
          <View key={label} style={[styles.statCard, { borderColor: `${color}30` }]}>
            <Text style={styles.statEmoji}>{emoji}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Quick actions */}
      <Text style={styles.sectionLabel}>Quick Access</Text>
      <View style={styles.quickRow}>
        <TouchableOpacity style={[styles.quickCard, { borderColor: `${colors.indigo}40` }]} onPress={() => router.push('/(tabs)/papers')}>
          <Text style={styles.quickEmoji}>📄</Text>
          <Text style={styles.quickTitle}>Question Papers</Text>
          <Text style={styles.quickSub}>Mid & End Sem</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.quickCard, { borderColor: `${colors.purple}40` }]} onPress={() => router.push('/(tabs)/notes')}>
          <Text style={styles.quickEmoji}>📚</Text>
          <Text style={styles.quickTitle}>Notes</Text>
          <Text style={styles.quickSub}>Subject-wise</Text>
        </TouchableOpacity>
      </View>

      {/* Admin card */}
      {isAdmin && (
        <>
          <Text style={styles.sectionLabel}>Admin</Text>
          <TouchableOpacity style={styles.adminCard} onPress={() => router.push('/admin')}>
            <View style={styles.adminCardLeft}>
              <Text style={{ fontSize: 26 }}>⚙️</Text>
              <View>
                <Text style={styles.adminCardTitle}>Admin Panel</Text>
                <Text style={styles.adminCardSub}>Upload papers, notes & manage users</Text>
              </View>
            </View>
            <Text style={styles.adminArrow}>›</Text>
          </TouchableOpacity>
        </>
      )}

      {/* Semesters */}
      <Text style={styles.sectionLabel}>Browse by Semester</Text>
      {semLoad ? (
        <View style={styles.semGrid}>
          {Array(8).fill(0).map((_, i) => <Skeleton key={i} height={80} style={{ borderRadius: radius.lg }} />)}
        </View>
      ) : (
        <View style={styles.semGrid}>
          {semesters.map(sem => (
            <TouchableOpacity
              key={sem.id}
              style={styles.semCard}
              onPress={() => router.push({ pathname: '/(tabs)/papers', params: { semesterId: sem.id } })}
            >
              <Text style={styles.semNum}>Sem {sem.number}</Text>
              <Text style={styles.semLabel} numberOfLines={2}>{sem.label}</Text>
              <Text style={styles.semArrow}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  greeting: { fontSize: fontSize.sm, color: colors.textMuted },
  name: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, letterSpacing: -0.5 },
  avatarWrap: { position: 'relative' },
  avatarText: {
    width: 44, height: 44, backgroundColor: colors.accentDim,
    borderRadius: radius.full, textAlign: 'center', lineHeight: 44,
    fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.accent,
    borderWidth: 1, borderColor: 'rgba(245,200,66,0.3)', overflow: 'hidden',
  },
  adminDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: 12, height: 12, backgroundColor: colors.green,
    borderRadius: radius.full, borderWidth: 2, borderColor: colors.bg,
  },

  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  statCard: {
    flex: 1, backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, padding: spacing.md, alignItems: 'center', gap: 4,
  },
  statEmoji: { fontSize: 20 },
  statValue: { fontSize: fontSize.xl, fontWeight: fontWeight.bold },
  statLabel: { fontSize: fontSize.xs, color: colors.textMuted },

  sectionLabel: {
    fontSize: fontSize.xs, fontWeight: fontWeight.bold,
    color: colors.textMuted, letterSpacing: 0.8,
    textTransform: 'uppercase', marginBottom: spacing.sm,
  },

  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  quickCard: {
    flex: 1, backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, padding: spacing.md, gap: 6,
  },
  quickEmoji: { fontSize: 28 },
  quickTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  quickSub: { fontSize: fontSize.xs, color: colors.textMuted },

  adminCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: `${colors.accent}30`,
    padding: spacing.md, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  adminCardLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  adminCardTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  adminCardSub: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  adminArrow: { fontSize: 24, color: colors.accent },

  semGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  semCard: {
    width: '47.5%', backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: 4,
  },
  semNum: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.accent },
  semLabel: { fontSize: fontSize.xs, color: colors.textMuted, lineHeight: 16 },
  semArrow: { fontSize: fontSize.sm, color: colors.textFaint, marginTop: 4 },
})
