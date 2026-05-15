import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, Alert, TextInput
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { Badge } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function AdminUsers() {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [msg, setMsg] = useState(null)

  useEffect(() => { fetchProfiles() }, [])

  function showMsg(type, text) {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3000)
  }

  async function fetchProfiles() {
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setProfiles(data ?? [])
    setLoading(false)
  }

  async function toggleRole(profile) {
    const newRole = profile.role === 'admin' ? 'student' : 'admin'
    Alert.alert(
      'Change Role',
      `Change ${profile.full_name || profile.email}'s role to ${newRole}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdatingId(profile.id)
            const { error } = await supabase
              .from('profiles')
              .update({ role: newRole })
              .eq('id', profile.id)
            if (error) {
              showMsg('error', error.message)
            } else {
              setProfiles(ps => ps.map(p => p.id === profile.id ? { ...p, role: newRole } : p))
              showMsg('success', `Role updated to ${newRole}.`)
            }
            setUpdatingId(null)
          }
        }
      ]
    )
  }

  const filtered = profiles.filter(p => {
    const q = search.toLowerCase()
    return (
      p.full_name?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.roll_number?.toLowerCase().includes(q)
    )
  })

  function renderItem({ item: p }) {
    const initial = p.full_name?.[0]?.toUpperCase() || p.email?.[0]?.toUpperCase() || '?'
    const joined  = new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

    return (
      <View style={styles.userCard}>
        <View style={styles.userLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName} numberOfLines={1}>{p.full_name || '—'}</Text>
            <Text style={styles.userEmail} numberOfLines={1}>{p.email}</Text>
            <View style={styles.userMeta}>
              {p.roll_number && <Text style={styles.roll}>{p.roll_number}</Text>}
              <Text style={styles.joined}>Joined {joined}</Text>
            </View>
          </View>
        </View>

        <View style={styles.userRight}>
          <Badge
            label={p.role}
            variant={p.role === 'admin' ? 'amber' : 'default'}
          />
          <TouchableOpacity
            style={[styles.roleBtn, p.role === 'admin' ? styles.roleBtnDemote : styles.roleBtnPromote]}
            onPress={() => toggleRole(p)}
            disabled={updatingId === p.id}
          >
            {updatingId === p.id
              ? <ActivityIndicator size="small" color={p.role === 'admin' ? colors.red : colors.accent} />
              : <Text style={[styles.roleBtnText, p.role === 'admin' ? styles.roleBtnTextDemote : styles.roleBtnTextPromote]}>
                  {p.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                </Text>
            }
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {msg && (
        <View style={[styles.banner, msg.type === 'success' ? styles.bannerSuccess : styles.bannerError]}>
          <Text style={styles.bannerText}>{msg.type === 'success' ? '✅' : '⚠️'}  {msg.text}</Text>
        </View>
      )}

      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or roll number..."
          placeholderTextColor={colors.textFaint}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.countText}>{filtered.length} user{filtered.length !== 1 ? 's' : ''}</Text>

      {loading ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={p => p.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No users found.</Text>
            </View>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  banner: { padding: spacing.md, paddingHorizontal: spacing.lg },
  bannerSuccess: { backgroundColor: colors.greenDim },
  bannerError:   { backgroundColor: colors.redDim },
  bannerText: { fontSize: fontSize.sm, color: colors.text },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    margin: spacing.lg, backgroundColor: colors.bgCard,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderLight,
    paddingHorizontal: spacing.md, paddingVertical: 10,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, color: colors.text, fontSize: fontSize.md },

  countText: { fontSize: fontSize.xs, color: colors.textFaint, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },

  list: { padding: spacing.lg, paddingTop: 0, paddingBottom: 60 },

  userCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md,
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm,
  },
  userLeft: { flexDirection: 'row', gap: spacing.sm, flex: 1 },
  avatar: {
    width: 40, height: 40, backgroundColor: colors.bgCard2,
    borderRadius: radius.full, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.borderLight,
  },
  avatarText: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.textMuted },
  userInfo: { flex: 1 },
  userName:  { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  userEmail: { fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  userMeta:  { flexDirection: 'row', gap: spacing.sm, marginTop: 4, flexWrap: 'wrap' },
  roll:      { fontSize: fontSize.xs, color: colors.textFaint },
  joined:    { fontSize: fontSize.xs, color: colors.textFaint },

  userRight: { alignItems: 'flex-end', gap: 8 },
  roleBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md,
    borderWidth: 1,
  },
  roleBtnPromote: { backgroundColor: colors.accentDim, borderColor: 'rgba(245,200,66,0.3)' },
  roleBtnDemote:  { backgroundColor: colors.redDim,    borderColor: 'rgba(239,68,68,0.3)' },
  roleBtnText: { fontSize: fontSize.xs, fontWeight: fontWeight.semibold },
  roleBtnTextPromote: { color: colors.accent },
  roleBtnTextDemote:  { color: colors.red },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: colors.textMuted, fontSize: fontSize.md },
})
