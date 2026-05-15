import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useSemesters() {
  const [semesters, setSemesters] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('semesters').select('*').order('number').then(({ data }) => {
      setSemesters(data ?? [])
      setLoading(false)
    })
  }, [])

  return { semesters, loading }
}

export function useSubjects(semesterId) {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!semesterId) { setSubjects([]); return }
    setLoading(true)
    supabase.from('subjects').select('*')
      .eq('semester_id', semesterId).order('name')
      .then(({ data }) => { setSubjects(data ?? []); setLoading(false) })
  }, [semesterId])

  return { subjects, loading }
}

export function useQuestionPapers(filters = {}) {
  const [papers, setPapers] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    let q = supabase.from('question_papers')
      .select('*, subjects(name,code), semesters(number,label)')
      .order('year', { ascending: false })

    if (filters.semesterId) q = q.eq('semester_id', filters.semesterId)
    if (filters.subjectId)  q = q.eq('subject_id',  filters.subjectId)
    if (filters.examType)   q = q.eq('exam_type',   filters.examType)

    const { data } = await q
    setPapers(data ?? [])
    setLoading(false)
  }, [filters.semesterId, filters.subjectId, filters.examType])

  useEffect(() => { fetch() }, [fetch])
  return { papers, loading, refetch: fetch }
}

export function useNotes(filters = {}) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    let q = supabase.from('notes')
      .select('*, subjects(name,code), semesters(number,label)')
      .order('created_at', { ascending: false })

    if (filters.semesterId) q = q.eq('semester_id', filters.semesterId)
    if (filters.subjectId)  q = q.eq('subject_id',  filters.subjectId)

    const { data } = await q
    setNotes(data ?? [])
    setLoading(false)
  }, [filters.semesterId, filters.subjectId])

  useEffect(() => { fetch() }, [fetch])
  return { notes, loading, refetch: fetch }
}
