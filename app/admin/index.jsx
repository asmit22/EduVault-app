import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, Platform
} from 'react-native'
import * as DocumentPicker from 'expo-document-picker'
import { useRouter } from 'expo-router'
import { supabase, BUCKETS } from '../../lib/supabase'
import { useSemesters, useSubjects, useQuestionPapers, useNotes } from '../../hooks/useData'
import { Input, Button, Badge } from '../../components/ui'
import { colors, spacing, fontSize, fontWeight, radius } from '../../constants/theme'
import * as FileSystem from 'expo-file-system'

const EXAM_TYPES = [
  { value: 'mid1',   label: 'Mid Term 1' },
  { value: 'mid2',   label: 'Mid Term 2' },
  { value: 'endsem', label: 'End Semester' },
]
const EXAM_COLORS = { mid1: 'blue', mid2: 'purple', endsem: 'green' }

export default function AdminPanel() {
  const [tab, setTab] = useState('papers') // papers | notes | subjects
  const [msg, setMsg] = useState(null)
  const router = useRouter()

  function showMsg(type, text) {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 4000)
  }

  return (
    <View style={styles.container}>
      {/* Message banner */}
      {msg && (
        <View style={[styles.banner, msg.type === 'success' ? styles.bannerSuccess : styles.bannerError]}>
          <Text style={styles.bannerText}>{msg.type === 'success' ? '✅' : '⚠️'}  {msg.text}</Text>
        </View>
      )}

      {/* Tab bar */}
      <View style={styles.tabs}>
        {[
          { id: 'papers',   label: '📄 Papers' },
          { id: 'notes',    label: '📚 Notes' },
          { id: 'subjects', label: '🏫 Subjects' },
        ].map(t => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, tab === t.id && styles.tabActive]}
            onPress={() => setTab(t.id)}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === 'papers'   && <UploadPapers   onMsg={showMsg} />}
        {tab === 'notes'    && <UploadNotes    onMsg={showMsg} />}
        {tab === 'subjects' && <ManageSubjects onMsg={showMsg} />}
      </ScrollView>
    </View>
  )
}

// ─── Upload Papers ────────────────────────────────────────────
function UploadPapers({ onMsg }) {
  const { semesters } = useSemesters()
  const [semesterId, setSemesterId] = useState('')
  const { subjects } = useSubjects(semesterId)
  const { papers, loading, refetch } = useQuestionPapers({ semesterId })

  const [form, setForm]   = useState({ title: '', subjectId: '', examType: 'mid1', year: String(new Date().getFullYear()) })
  const [file, setFile]   = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' })
    if (!result.canceled && result.assets?.[0]) setFile(result.assets[0])
  }

  async function handleUpload() {
    if (!file || !form.title || !form.subjectId || !semesterId) {
      onMsg('error', 'Fill all fields and select a PDF.')
      return
    }
    if (file.size > 10 * 1024 * 1024) { onMsg('error', 'File must be under 10 MB.'); return }

    setSaving(true)
    try {
      const path = `sem${semesterId}/${form.subjectId}/${form.examType}_${form.year}_${Date.now()}.pdf`
      const base64 = await FileSystem.readAsStringAsync(file.uri, {
      encoding: FileSystem.EncodingType.Base64,
      })
      const byteArray = Uint8Array.from(atob(base64), c => c.charCodeAt(0))

      const { error: uploadErr } = await supabase.storage
      .from(BUCKETS.QUESTION_PAPERS)
      .upload(path, byteArray, { contentType: 'application/pdf' })
      if (uploadErr) throw uploadErr

      const { error: dbErr } = await supabase.from('question_papers').insert({
        title: form.title, subject_id: form.subjectId, semester_id: semesterId,
        exam_type: form.examType, year: parseInt(form.year),
        file_path: path, file_size_kb: Math.round(file.size / 1024),
      })
      if (dbErr) throw dbErr

      onMsg('success', 'Paper uploaded!')
      setForm({ title: '', subjectId: '', examType: 'mid1', year: String(new Date().getFullYear()) })
      setFile(null)
      refetch()
    } catch (err) {
      onMsg('error', err.message || 'Upload failed.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(paper) {
    Alert.alert('Delete Paper', `Delete "${paper.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          setDeletingId(paper.id)
          try {
            await supabase.storage.from(BUCKETS.QUESTION_PAPERS).remove([paper.file_path])
            await supabase.from('question_papers').delete().eq('id', paper.id)
            onMsg('success', 'Deleted.')
            refetch()
          } catch (err) {
            onMsg('error', err.message)
          } finally {
            setDeletingId(null)
          }
        }
      }
    ])
  }

  return (
    <View style={styles.section}>
      <SectionCard title="Upload Question Paper">
        {/* Semester picker */}
        <Text style={styles.fieldLabel}>Semester</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
          {semesters.map(s => (
            <TouchableOpacity
              key={s.id} style={[styles.pickerChip, semesterId === s.id && styles.pickerChipActive]}
              onPress={() => { setSemesterId(s.id); setForm(f => ({ ...f, subjectId: '' })) }}
            >
              <Text style={[styles.pickerChipText, semesterId === s.id && styles.pickerChipTextActive]}>Sem {s.number}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Subject picker */}
        {semesterId && (
          <>
            <Text style={styles.fieldLabel}>Subject</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
              {subjects.map(s => (
                <TouchableOpacity
                  key={s.id} style={[styles.pickerChip, form.subjectId === s.id && styles.pickerChipActive]}
                  onPress={() => setForm(f => ({ ...f, subjectId: s.id }))}
                >
                  <Text style={[styles.pickerChipText, form.subjectId === s.id && styles.pickerChipTextActive]}>{s.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <Input
          label="Paper Title" placeholder="e.g. Data Structures End Sem 2024"
          value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))}
        />

        {/* Exam type */}
        <Text style={styles.fieldLabel}>Exam Type</Text>
        <View style={styles.examTypeRow}>
          {EXAM_TYPES.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[styles.examChip, form.examType === t.value && styles.examChipActive]}
              onPress={() => setForm(f => ({ ...f, examType: t.value }))}
            >
              <Text style={[styles.examChipText, form.examType === t.value && styles.examChipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          label="Year" placeholder="2024" keyboardType="numeric"
          value={form.year} onChangeText={v => setForm(f => ({ ...f, year: v }))}
        />

        {/* File picker */}
        <TouchableOpacity style={styles.filePicker} onPress={pickFile}>
          <Text style={styles.filePickerIcon}>📎</Text>
          <Text style={styles.filePickerText} numberOfLines={1}>
            {file ? file.name : 'Tap to select PDF (max 10 MB)'}
          </Text>
        </TouchableOpacity>

        <Button label={saving ? 'Uploading...' : 'Upload Paper'} onPress={handleUpload} loading={saving} />
      </SectionCard>

      {/* Uploaded papers list */}
      <SectionCard title="Uploaded Papers">
        <Text style={styles.fieldLabel}>Filter by Semester</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
          <TouchableOpacity style={[styles.pickerChip, !semesterId && styles.pickerChipActive]} onPress={() => setSemesterId('')}>
            <Text style={[styles.pickerChipText, !semesterId && styles.pickerChipTextActive]}>All</Text>
          </TouchableOpacity>
          {semesters.map(s => (
            <TouchableOpacity key={s.id} style={[styles.pickerChip, semesterId === s.id && styles.pickerChipActive]} onPress={() => setSemesterId(s.id)}>
              <Text style={[styles.pickerChipText, semesterId === s.id && styles.pickerChipTextActive]}>Sem {s.number}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: spacing.md }} /> : papers.length === 0 ? (
          <Text style={styles.emptyText}>No papers uploaded yet.</Text>
        ) : papers.map(p => (
          <View key={p.id} style={styles.listItem}>
            <View style={styles.listItemInfo}>
              <Text style={styles.listItemTitle} numberOfLines={1}>{p.title}</Text>
              <View style={styles.listItemMeta}>
                <Text style={styles.listItemMetaText}>{p.subjects?.name} · {p.year}</Text>
                <Badge label={p.exam_type} variant={EXAM_COLORS[p.exam_type]} />
              </View>
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(p)}
              disabled={deletingId === p.id}
            >
              {deletingId === p.id
                ? <ActivityIndicator size="small" color={colors.red} />
                : <Text style={styles.deleteBtnText}>🗑</Text>
              }
            </TouchableOpacity>
          </View>
        ))}
      </SectionCard>
    </View>
  )
}

// ─── Upload Notes ─────────────────────────────────────────────
function UploadNotes({ onMsg }) {
  const { semesters } = useSemesters()
  const [semesterId, setSemesterId] = useState('')
  const { subjects } = useSubjects(semesterId)
  const { notes, loading, refetch } = useNotes({ semesterId })

  const [form, setForm] = useState({ title: '', description: '', subjectId: '' })
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  async function pickFile() {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    })
    if (!result.canceled && result.assets?.[0]) setFile(result.assets[0])
  }

  async function handleUpload() {
    if (!file || !form.title || !form.subjectId || !semesterId) {
      onMsg('error', 'Fill all fields and select a file.'); return
    }
    if (file.size > 20 * 1024 * 1024) { onMsg('error', 'File must be under 20 MB.'); return }

    setSaving(true)
    try {
      const ext = file.name.split('.').pop()
      const path = `sem${semesterId}/${form.subjectId}/${Date.now()}.${ext}`
      const base64 = await FileSystem.readAsStringAsync(file.uri, {
  encoding: FileSystem.EncodingType.Base64,
})
const byteArray = Uint8Array.from(atob(base64), c => c.charCodeAt(0))
const mimeType = file.name.endsWith('.pdf') ? 'application/pdf'
  : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const { error: uploadErr } = await supabase.storage
  .from(BUCKETS.NOTES)
  .upload(path, byteArray, { contentType: mimeType })
if (uploadErr) throw uploadErr

      const { error: dbErr } = await supabase.from('notes').insert({
        title: form.title, description: form.description,
        subject_id: form.subjectId, semester_id: semesterId,
        file_path: path, file_size_kb: Math.round(file.size / 1024),
      })
      if (dbErr) throw dbErr

      onMsg('success', 'Notes uploaded!')
      setForm({ title: '', description: '', subjectId: '' })
      setFile(null)
      refetch()
    } catch (err) {
      onMsg('error', err.message || 'Upload failed.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(note) {
    Alert.alert('Delete Note', `Delete "${note.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          setDeletingId(note.id)
          try {
            await supabase.storage.from(BUCKETS.NOTES).remove([note.file_path])
            await supabase.from('notes').delete().eq('id', note.id)
            onMsg('success', 'Deleted.')
            refetch()
          } catch (err) {
            onMsg('error', err.message)
          } finally {
            setDeletingId(null)
          }
        }
      }
    ])
  }

  return (
    <View style={styles.section}>
      <SectionCard title="Upload Notes">
        <Text style={styles.fieldLabel}>Semester</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
          {semesters.map(s => (
            <TouchableOpacity key={s.id} style={[styles.pickerChip, semesterId === s.id && styles.pickerChipActive]} onPress={() => { setSemesterId(s.id); setForm(f => ({ ...f, subjectId: '' })) }}>
              <Text style={[styles.pickerChipText, semesterId === s.id && styles.pickerChipTextActive]}>Sem {s.number}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {semesterId && (
          <>
            <Text style={styles.fieldLabel}>Subject</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
              {subjects.map(s => (
                <TouchableOpacity key={s.id} style={[styles.pickerChip, form.subjectId === s.id && styles.pickerChipActive]} onPress={() => setForm(f => ({ ...f, subjectId: s.id }))}>
                  <Text style={[styles.pickerChipText, form.subjectId === s.id && styles.pickerChipTextActive]}>{s.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <Input label="Title" placeholder="e.g. Unit 3 – Trees and Graphs" value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} />
        <Input label="Description (optional)" placeholder="Brief description" value={form.description} onChangeText={v => setForm(f => ({ ...f, description: v }))} />

        <TouchableOpacity style={styles.filePicker} onPress={pickFile}>
          <Text style={styles.filePickerIcon}>📎</Text>
          <Text style={styles.filePickerText} numberOfLines={1}>
            {file ? file.name : 'Tap to select PDF or DOCX (max 20 MB)'}
          </Text>
        </TouchableOpacity>

        <Button label={saving ? 'Uploading...' : 'Upload Notes'} onPress={handleUpload} loading={saving} />
      </SectionCard>

      <SectionCard title="Uploaded Notes">
        {loading ? <ActivityIndicator color={colors.accent} /> : notes.length === 0 ? (
          <Text style={styles.emptyText}>No notes uploaded yet.</Text>
        ) : notes.map(n => (
          <View key={n.id} style={styles.listItem}>
            <View style={styles.listItemInfo}>
              <Text style={styles.listItemTitle} numberOfLines={1}>{n.title}</Text>
              <Text style={styles.listItemMetaText}>{n.subjects?.name} · Sem {n.semesters?.number}</Text>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(n)} disabled={deletingId === n.id}>
              {deletingId === n.id ? <ActivityIndicator size="small" color={colors.red} /> : <Text style={styles.deleteBtnText}>🗑</Text>}
            </TouchableOpacity>
          </View>
        ))}
      </SectionCard>
    </View>
  )
}

// ─── Manage Subjects ──────────────────────────────────────────
function ManageSubjects({ onMsg }) {
  const { semesters } = useSemesters()
  const [selectedSem, setSelectedSem] = useState('')
  const { subjects, refetch } = useSubjects(selectedSem)

  const [semForm, setSemForm] = useState({ number: '', label: '' })
  const [subForm, setSubForm] = useState({ name: '', code: '' })
  const [saving, setSaving] = useState(false)

  async function addSemester() {
    if (!semForm.number || !semForm.label) { onMsg('error', 'Fill both fields.'); return }
    setSaving(true)
    try {
      const { error } = await supabase.from('semesters').insert({ number: parseInt(semForm.number), label: semForm.label })
      if (error) throw error
      onMsg('success', 'Semester added!')
      setSemForm({ number: '', label: '' })
    } catch (err) { onMsg('error', err.message) }
    finally { setSaving(false) }
  }

  async function addSubject() {
    if (!selectedSem || !subForm.name || !subForm.code) { onMsg('error', 'Select a semester and fill both fields.'); return }
    setSaving(true)
    try {
      const { error } = await supabase.from('subjects').insert({ name: subForm.name, code: subForm.code.toUpperCase(), semester_id: selectedSem })
      if (error) throw error
      onMsg('success', 'Subject added!')
      setSubForm({ name: '', code: '' })
      refetch?.()
    } catch (err) { onMsg('error', err.message) }
    finally { setSaving(false) }
  }

  return (
    <View style={styles.section}>
      <SectionCard title="Add Semester">
        <View style={styles.row}>
          <Input label="Number" placeholder="1" keyboardType="numeric" value={semForm.number} onChangeText={v => setSemForm(f => ({ ...f, number: v }))} style={{ flex: 1 }} />
          <Input label="Label" placeholder="First Year First Sem" value={semForm.label} onChangeText={v => setSemForm(f => ({ ...f, label: v }))} style={{ flex: 2 }} />
        </View>
        <Button label="Add Semester" onPress={addSemester} loading={saving} variant="secondary" />
      </SectionCard>

      <SectionCard title="Add Subject">
        <Text style={styles.fieldLabel}>Semester</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerRow} contentContainerStyle={styles.pickerContent}>
          {semesters.map(s => (
            <TouchableOpacity key={s.id} style={[styles.pickerChip, selectedSem === s.id && styles.pickerChipActive]} onPress={() => setSelectedSem(s.id)}>
              <Text style={[styles.pickerChipText, selectedSem === s.id && styles.pickerChipTextActive]}>Sem {s.number}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.row}>
          <Input label="Subject Name" placeholder="Data Structures" value={subForm.name} onChangeText={v => setSubForm(f => ({ ...f, name: v }))} style={{ flex: 2 }} />
          <Input label="Code" placeholder="CS301" value={subForm.code} onChangeText={v => setSubForm(f => ({ ...f, code: v }))} style={{ flex: 1 }} />
        </View>
        <Button label="Add Subject" onPress={addSubject} loading={saving} variant="secondary" />

        {selectedSem && subjects.length > 0 && (
          <View style={styles.subjectsList}>
            <Text style={styles.fieldLabel}>Subjects in this semester</Text>
            {subjects.map(s => (
              <View key={s.id} style={styles.subjectRow}>
                <Text style={styles.subjectName}>{s.name}</Text>
                <View style={styles.subjectCode}><Text style={styles.subjectCodeText}>{s.code}</Text></View>
              </View>
            ))}
          </View>
        )}
      </SectionCard>
    </View>
  )
}

function SectionCard({ title, children }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionCardTitle}>{title}</Text>
      <View style={styles.sectionDivider} />
      <View style={styles.sectionCardBody}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  banner: {
    padding: spacing.md, paddingHorizontal: spacing.lg,
  },
  bannerSuccess: { backgroundColor: colors.greenDim },
  bannerError:   { backgroundColor: colors.redDim },
  bannerText: { fontSize: fontSize.sm, color: colors.text },

  tabs: {
    flexDirection: 'row', backgroundColor: colors.bgCard,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.accent },
  tabText: { fontSize: fontSize.sm, color: colors.textMuted, fontWeight: fontWeight.medium },
  tabTextActive: { color: colors.accent, fontWeight: fontWeight.semibold },

  scroll: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingBottom: 60, gap: spacing.lg },

  section: { gap: spacing.lg },

  sectionCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  sectionCardTitle: {
    fontSize: fontSize.md, fontWeight: fontWeight.semibold,
    color: colors.text, padding: spacing.md,
  },
  sectionDivider: { height: 1, backgroundColor: colors.border },
  sectionCardBody: { padding: spacing.md, gap: spacing.md },

  fieldLabel: { fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.textMuted, letterSpacing: 0.5, textTransform: 'uppercase' },

  pickerRow: { flexGrow: 0, marginVertical: 4 },
  pickerContent: { gap: 8, flexDirection: 'row' },
  pickerChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.full,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.borderLight,
  },
  pickerChipActive: { backgroundColor: colors.accentDim, borderColor: 'rgba(245,200,66,0.4)' },
  pickerChipText: { fontSize: fontSize.sm, color: colors.textMuted },
  pickerChipTextActive: { color: colors.accent, fontWeight: fontWeight.semibold },

  examTypeRow: { flexDirection: 'row', gap: 8 },
  examChip: {
    flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.md,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.borderLight,
  },
  examChipActive: { backgroundColor: colors.accentDim, borderColor: 'rgba(245,200,66,0.4)' },
  examChipText: { fontSize: fontSize.xs, color: colors.textMuted, fontWeight: fontWeight.medium },
  examChipTextActive: { color: colors.accent, fontWeight: fontWeight.bold },

  filePicker: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.bg, borderWidth: 2, borderColor: colors.borderLight,
    borderStyle: 'dashed', borderRadius: radius.md, padding: spacing.md,
  },
  filePickerIcon: { fontSize: 20 },
  filePickerText: { flex: 1, fontSize: fontSize.sm, color: colors.textMuted },

  listItem: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.bg, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: spacing.sm,
  },
  listItemInfo: { flex: 1 },
  listItemTitle: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.text },
  listItemMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  listItemMetaText: { fontSize: fontSize.xs, color: colors.textMuted },

  deleteBtn: {
    width: 36, height: 36, backgroundColor: colors.redDim, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtnText: { fontSize: 16 },

  emptyText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },

  row: { flexDirection: 'row', gap: spacing.sm },

  subjectsList: { gap: 8, marginTop: 4 },
  subjectRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.bg, borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.border, padding: spacing.sm,
  },
  subjectName: { fontSize: fontSize.sm, color: colors.text, fontWeight: fontWeight.medium, flex: 1 },
  subjectCode: {
    backgroundColor: colors.bgCard2, borderRadius: radius.full,
    borderWidth: 1, borderColor: colors.borderLight, paddingHorizontal: 10, paddingVertical: 3,
  },
  subjectCodeText: { fontSize: fontSize.xs, color: colors.textMuted },
})
