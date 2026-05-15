import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Linking, RefreshControl
} from 'react-native'
import { useSemesters, useSubjects, useNotes } from '../../hooks/useData'
import { getSignedUrl, BUCKETS } from '../../lib/supabase'
import { EmptyState, Skeleton } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

export default function Notes() {
  const [semesterId, setSemesterId] = useState('')
  const [subjectId,  setSubjectId]  = useState('')
  const [downloadingId, setDownloadingId] = useState(null)

  const { semesters } = useSemesters()
  const { subjects }  = useSubjects(semesterId)
  const { notes, loading, refetch } = useNotes({ semesterId, subjectId })

  async function handleDownload(note) {
    setDownloadingId(note.id)
    try {
      const url = await getSignedUrl(BUCKETS.NOTES, note.file_path)
      await Linking.openURL(url)
    } catch {
      Alert.alert('Download Failed', 'Could not generate download link. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  // Group by subject
  const grouped = notes.reduce((acc, note) => {
    const key = note.subject_id
    if (!acc[key]) acc[key] = { subject: note.subjects, items: [] }
    acc[key].items.push(note)
    return acc
  }, {})

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notes</Text>
        <Text style={styles.headerSub}>Subject-wise study material</Text>
      </View>

      {/* Semester filter */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        style={styles.filtersBar} contentContainerStyle={styles.filtersContent}
      >
        <FilterChip label="All Sems" active={!semesterId} onPress={() => { setSemesterId(''); setSubjectId('') }} />
        {semesters.map(s => (
          <FilterChip
            key={s.id} label={`Sem ${s.number}`}
            active={semesterId === s.id}
            onPress={() => { setSemesterId(s.id); setSubjectId('') }}
          />
        ))}
      </ScrollView>

      {/* Subject filter */}
      {semesterId && subjects.length > 0 && (
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          style={styles.filtersBar} contentContainerStyle={styles.filtersContent}
        >
          <FilterChip label="All Subjects" active={!subjectId} onPress={() => setSubjectId('')} />
          {subjects.map(s => (
            <FilterChip
              key={s.id} label={s.code}
              active={subjectId === s.id}
              onPress={() => setSubjectId(s.id)}
            />
          ))}
        </ScrollView>
      )}

      {!loading && (
        <Text style={styles.countText}>{notes.length} note{notes.length !== 1 ? 's' : ''}</Text>
      )}

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.accent} />}
      >
        {loading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} height={100} style={styles.skeletonItem} />)
        ) : notes.length === 0 ? (
          <EmptyState icon="📚" title="No notes found" description="Try adjusting the filters above." />
        ) : (
          Object.values(grouped).map(({ subject, items }) => (
            <View key={subject?.id} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionName}>{subject?.name}</Text>
                <View style={styles.sectionCode}>
                  <Text style={styles.sectionCodeText}>{subject?.code}</Text>
                </View>
              </View>
              {items.map(note => (
                <NoteCard
                  key={note.id}
                  note={note}
                  downloading={downloadingId === note.id}
                  onDownload={() => handleDownload(note)}
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  )
}

function FilterChip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress} activeOpacity={0.7}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

function NoteCard({ note, downloading, onDownload }) {
  const date = new Date(note.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
  const size = note.file_size_kb
    ? note.file_size_kb >= 1024
      ? `${(note.file_size_kb / 1024).toFixed(1)} MB`
      : `${note.file_size_kb} KB`
    : null

  return (
    <View style={styles.noteCard}>
      <View style={styles.noteIconWrap}>
        <Text style={styles.noteIcon}>📚</Text>
      </View>
      <View style={styles.noteInfo}>
        <Text style={styles.noteTitle} numberOfLines={2}>{note.title}</Text>
        {note.description && (
          <Text style={styles.noteDesc} numberOfLines={1}>{note.description}</Text>
        )}
        <Text style={styles.noteMeta}>{date}{size ? ` · ${size}` : ''}</Text>
      </View>
      <TouchableOpacity
        style={[styles.downloadBtn, downloading && styles.downloadBtnActive]}
        onPress={onDownload}
        disabled={downloading}
      >
        {downloading
          ? <ActivityIndicator size="small" color={colors.accent} />
          : <Text style={styles.downloadIcon}>↓</Text>
        }
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  headerTitle: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, letterSpacing: -0.5 },
  headerSub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 4 },

  filtersBar: { flexGrow: 0 },
  filtersContent: { paddingHorizontal: spacing.lg, paddingVertical: 6, gap: 8, flexDirection: 'row' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full,
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.borderLight,
  },
  chipActive: { backgroundColor: colors.accentDim, borderColor: 'rgba(245,200,66,0.4)' },
  chipText: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium },
  chipTextActive: { color: colors.accent },

  countText: { fontSize: fontSize.xs, color: colors.textFaint, paddingHorizontal: spacing.lg, marginTop: 4 },

  list: { flex: 1 },
  listContent: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  skeletonItem: { borderRadius: radius.lg },

  section: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  sectionName: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text, flex: 1 },
  sectionCode: {
    backgroundColor: colors.bgCard2, borderRadius: radius.full,
    borderWidth: 1, borderColor: colors.borderLight, paddingHorizontal: 10, paddingVertical: 3,
  },
  sectionCodeText: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: fontWeight.medium },

  noteCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md, gap: spacing.sm,
  },
  noteIconWrap: {
    width: 44, height: 44, backgroundColor: colors.purpleDim,
    borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
  },
  noteIcon: { fontSize: 20 },
  noteInfo: { flex: 1, gap: 3 },
  noteTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text },
  noteDesc:  { fontSize: fontSize.xs, color: colors.textMuted },
  noteMeta:  { fontSize: fontSize.xs, color: colors.textFaint },

  downloadBtn: {
    width: 40, height: 40, backgroundColor: colors.bgCard2,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderLight,
    alignItems: 'center', justifyContent: 'center',
  },
  downloadBtnActive: { borderColor: colors.accent },
  downloadIcon: { fontSize: 18, color: colors.accent, fontWeight: fontWeight.bold },
})
