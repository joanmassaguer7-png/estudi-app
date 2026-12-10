import type { Birthday } from './birthday'
import { useLiveQuery } from 'dexie-react-hooks'
import { crownsKey, db, GENERAL_ID } from './db'
import { DEFAULT_REMINDER, REMINDER_KEY, type ReminderSettings } from './reminder'

// useLiveQuery torna a executar la consulta automàticament cada vegada que
// canvien les dades: la pantalla sempre mostra l'estat actual.

export function useCourseData(courseId: string | undefined) {
  return useLiveQuery(async () => {
    if (!courseId) return undefined
    if (courseId === GENERAL_ID) return loadGeneral()
    const [course, topics, subtopics, allQuestions, attempts, sessions, crownsRow, allDaily] = await Promise.all([
      db.courses.get(courseId),
      db.topics.where('courseId').equals(courseId).sortBy('order'),
      db.subtopics.where('courseId').equals(courseId).sortBy('order'),
      db.questions.where('courseId').equals(courseId).toArray(),
      db.attempts.where('courseId').equals(courseId).toArray(),
      db.sessions.where('courseId').equals(courseId).reverse().sortBy('finishedAt'),
      db.settings.get(crownsKey(courseId)),
      // Repassos diaris de tots els cursos: la ratxa compta el dia si se n'ha fet almenys un.
      db.sessions.filter((s) => s.mode === 'repas-diari').toArray(),
    ])
    if (!course) return undefined
    const topicIds = new Set(topics.map((t) => t.id))
    // Les preguntes extra difícils només es fan servir al mode Extra difícil.
    const extraQuestions = allQuestions.filter((q) => q.difficulty === 4)
    const questions = allQuestions.filter((q) => q.difficulty !== 4)
    // Si un tema s'ha eliminat del temari, la seva corona deixa de comptar.
    const crowns = ((crownsRow?.value as string[] | undefined) ?? []).filter((id) => topicIds.has(id))
    return { course, topics, subtopics, questions, extraQuestions, attempts, sessions, crowns, allDaily }
  }, [courseId])
}

/** Totes les assignatures juntes, per a la pestanya «General» (temes reals, ordenats per assignatura). */
async function loadGeneral() {
  const [courses, topics, subtopics, allQuestions, attempts, sessions, crownsRow] = await Promise.all([
    db.courses.toArray(),
    db.topics.toArray(),
    db.subtopics.toArray(),
    db.questions.toArray(),
    db.attempts.toArray(),
    db.sessions.reverse().sortBy('finishedAt'),
    db.settings.get(crownsKey(GENERAL_ID)),
  ])
  const sorted = courses.sort((a, b) => a.title.localeCompare(b.title, 'ca'))
  const rank = new Map(sorted.map((c, i) => [c.id, i]))
  const byCourse = <T extends { courseId: string; order: number }>(a: T, b: T) => (rank.get(a.courseId) ?? 0) - (rank.get(b.courseId) ?? 0) || a.order - b.order
  topics.sort(byCourse)
  subtopics.sort(byCourse)
  const topicIds = new Set(topics.map((t) => t.id))
  const course = { id: GENERAL_ID, title: 'General', description: '', contentVersion: 0, updatedAt: '' }
  const allDaily = sessions.filter((s) => s.mode === 'repas-diari')
  return {
    course,
    topics,
    subtopics,
    questions: allQuestions.filter((q) => q.difficulty !== 4),
    extraQuestions: allQuestions.filter((q) => q.difficulty === 4),
    attempts,
    // El Repàs diari de cada assignatura no és el de la pestanya General: només compten els d'aquí.
    sessions: sessions.filter((s) => s.mode !== 'repas-diari' || s.courseId === GENERAL_ID),
    crowns: ((crownsRow?.value as string[] | undefined) ?? []).filter((id) => topicIds.has(id)),
    allDaily,
    /** Nom de l'assignatura de cada tema, per agrupar-los. */
    courseTitles: Object.fromEntries(sorted.map((c) => [c.id, c.title])) as Record<string, string>,
  }
}

export type CourseData = NonNullable<ReturnType<typeof useCourseData>> & { courseTitles?: Record<string, string> }

/**
 * Totes les assignatures juntes, per a les estadístiques generals.
 * Té la mateixa forma que les dades d'un curs: cada curs fa de «tema» i els seus temes fan de «subtemes»,
 * així la pantalla d'estadístiques el pot mostrar igual.
 */
export function useGeneralData(): (CourseData & { courseCount: number }) | undefined {
  return useLiveQuery(async () => {
    const [courses, topics, allQuestions, attempts, sessions] = await Promise.all([
      db.courses.toArray(),
      db.topics.toArray(),
      db.questions.toArray(),
      db.attempts.toArray(),
      db.sessions.reverse().sortBy('finishedAt'),
    ])
    const sorted = courses.sort((a, b) => a.title.localeCompare(b.title, 'ca'))
    const asTopics = sorted.map((c, i) => ({ id: c.id, courseId: '*', number: String(i + 1), title: c.title, order: i + 1, createdAt: c.updatedAt }))
    const asSubs = topics
      .sort((a, b) => a.order - b.order)
      .map((t) => ({ id: t.id, courseId: '*', topicId: t.courseId, number: t.number, title: t.title, order: t.order, content: '' }))
    const remap = (q: (typeof allQuestions)[number]) => ({ ...q, topicId: q.courseId, subtopicId: q.topicId })
    const questions = allQuestions.filter((q) => q.difficulty !== 4).map(remap)
    const extraQuestions = allQuestions.filter((q) => q.difficulty === 4).map(remap)
    const course = { id: '*', title: 'General', description: '', contentVersion: 0, updatedAt: '' }
    const allDaily = sessions.filter((s) => s.mode === 'repas-diari')
    return { course, topics: asTopics, subtopics: asSubs, questions, extraQuestions, attempts, sessions, crowns: [] as string[], allDaily, courseCount: courses.length }
  }, [])
}

/** Configuració general que fan servir diverses pantalles. */
export function useAppSettings() {
  return useLiveQuery(async () => {
    const [reminder, lastBackup, backupSnooze, profile, backupEmail, birthdaySeen] = await Promise.all([
      db.settings.get(REMINDER_KEY),
      db.settings.get(LAST_BACKUP_KEY),
      db.settings.get(BACKUP_SNOOZE_KEY),
      db.settings.get(PROFILE_KEY),
      db.settings.get(BACKUP_EMAIL_KEY),
      db.settings.get('aniversari-vist'),
    ])
    return {
      /** Nom de la persona que fa servir l'app (es demana el primer cop). */
      name: ((profile?.value as { name?: string } | undefined)?.name ?? '').trim(),
      /** Aniversari (dia i mes), si l'ha posat. */
      birthday: ((profile?.value as { birthday?: Birthday } | undefined)?.birthday ?? null) as Birthday | null,
      birthdaySeen: (birthdaySeen?.value as number | undefined) ?? null,
      reminder: { ...DEFAULT_REMINDER, ...((reminder?.value as Partial<ReminderSettings>) ?? {}) },
      lastBackup: (lastBackup?.value as string | undefined) ?? null,
      backupSnooze: (backupSnooze?.value as string | undefined) ?? null,
      /** Correu on la persona s'envia les còpies de seguretat (només es guarda al dispositiu). */
      backupEmail: (backupEmail?.value as string | undefined) ?? '',
    }
  }, [])
}

export const LAST_BACKUP_KEY = 'darrera-copia'
export const PROFILE_KEY = 'perfil'
export const BACKUP_SNOOZE_KEY = 'copia-ajornada'
export const BACKUP_EMAIL_KEY = 'correu-copia'
