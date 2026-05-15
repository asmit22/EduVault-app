import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Linking, RefreshControl
} from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useSemesters, useSubjects, useQuestionPapers } from '../../hooks/useData'
import { getSignedUrl, BUCKETS } from '../../lib/supabase'
import { Badge, EmptyState, Skeleton } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'

const EXAM_TYPES = [
  { value: '',       label: 'All Types' },
  { value: 'mid1',   label: 'Mid Term 1' },
  { value: 'mid2',   label: 'Mid Term 2' },
  { value: 'endsem', label: 'End Sem' },
]

const EXAM_BADGE = {
  mid1:   { label: 'Mid 1',   variant: 'blue' },
  mid2:   { label: 'Mid 2',   variant: 'purple' },
  endsem: { label: 'End Sem', variant: 'green' },
}

export default function QuestionPapers() {
  const params = useLocalSearchParams()

  const [semesterId, setSemesterId] = useState(params.semesterId || '')
  const [subjectId,  setSubjectId]  = useState('')
  const [examType,   setExamType]   = useState('')
  const [downloadingId, setDownloadingId] = useState(null)

  const { semesters } = useSemesters()
  const { subjects }  = useSubjects(semesterId)
  const { papers, loading, refetch } = useQuestionPapers({ semesterId, subjectId, examType })

  // update if navigated with semesterId param
  useEffect(() => {
    if (params.semesterId) setSemesterId(params.semesterId)
  }, [params.semesterId])

  async function handleDownload(paper) {
    setDownloadingId(paper.id)
    try {
      const url = await getSignedUrl(BUCKETS.QUESTION_PAPERS, paper.file_path)
      await Linking.openURL(url)
    } catch {
      Alert.alert('Download Failed', 'Could not generate download link. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Question Papers</Text>
        <Text style={styles.headerSub}>Past year mid-term & end-semester papers</Text>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersBar}
        contentContainerStyle={styles.filtersContent}
      >
        {/* Semester chips */}
        <FilterChip
          label="All Sems"
          active={!semesterId}
          onPress={() => { setSemesterId(''); setSubjectId('') }}
        />
        {semesters.map(s => (
          <FilterChip
            key={s.id}
            label={`Sem ${s.number}`}
            active={semesterId === s.id}
            onPress={() => { setSemesterId(s.id); setSubjectId('') }}
          />
        ))}
      </ScrollView>

      {/* Subject filter (only when semester selected) */}
      {semesterId && subjects.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersBar}
          contentContainerStyle={styles.filtersContent}
        >
          <FilterChip label="All Subjects" active={!subjectId} onPress={() => setSubjectId('')} />
          {subjects.map(s => (
            <FilterChip
              key={s.id}
              label={s.code}
              active={subjectId === s.id}
              onPress={() => setSubjectId(s.id)}
            />
          ))}
        </ScrollView>
      )}

      {/* Exam type filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersBar}
        contentContainerStyle={styles.filtersContent}
      >
        {EXAM_TYPES.map(t => (
          <FilterChip
            key={t.value}
            label={t.label}
            active={examType === t.value}
            onPress={() => setExamType(t.value)}
          />
        ))}
      </ScrollView>

      {/* Count */}
      {!loading && (
        <Text style={styles.countText}>{papers.length} paper{papers.length !== 1 ? 's' : ''}</Text>
      )}

      {/* List */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={refetch} tintColor={colors.accent} />}
      >
        {loading ? (
          Array(5).fill(0).map((_, i) => <Skeleton key={i} height={88} style={styles.skeletonItem} />)
        ) : papers.length === 0 ? (
          <EmptyState icon="📄" title="No papers found" description="Try adjusting the filters above." />
        ) : (
          papers.map(paper => (
            <PaperCard
              key={paper.id}
              paper={paper}
              downloading={downloadingId === paper.id}
              onDownload={() => handleDownload(paper)}
            />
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
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

function PaperCard({ paper, downloading, onDownload }) {
  const badge = EXAM_BADGE[paper.exam_type] || { label: paper.exam_type, variant: 'default' }
  return (
    <View style={styles.paperCard}>
      <View style={styles.paperIconWrap}>
        <Text style={styles.paperIcon}>📄</Text>
      </View>
      <View style={styles.paperInfo}>
        <View style={styles.paperTitleRow}>
          <Text style={styles.paperTitle} numberOfLines={1}>{paper.title}</Text>
          <Badge label={badge.label} variant={badge.variant} />
        </View>
        <Text style={styles.paperMeta}>
          {paper.subjects?.name} · Sem {paper.semesters?.number} · {paper.year}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.downloadBtn, downloading && styles.downloadBtnLoading]}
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
  listContent: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
  skeletonItem: { borderRadius: radius.lg, marginBottom: 8 },

  paperCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    flexDirection: 'row', alignItems: 'center',
    padding: spacing.md, gap: spacing.sm,
  },
  paperIconWrap: {
    width: 44, height: 44, backgroundColor: colors.indigoDim,
    borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
  },
  paperIcon: { fontSize: 20 },
  paperInfo: { flex: 1, gap: 4 },
  paperTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  paperTitle: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text, flex: 1 },
  paperMeta: { fontSize: fontSize.xs, color: colors.textMuted },

  downloadBtn: {
    width: 40, height: 40, backgroundColor: colors.bgCard2,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderLight,
    alignItems: 'center', justifyContent: 'center',
  },
  downloadBtnLoading: { borderColor: colors.accent },
  downloadIcon: { fontSize: 18, color: colors.accent, fontWeight: fontWeight.bold },
})
