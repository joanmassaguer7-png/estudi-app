import { db, GENERAL_ID, newId } from './db'
import type { Attempt, Question, StudyMode, TestSession } from './types'
import { type Answer, isRight, normalize } from '../logic/answers'

/** Guarda un test acabat i un intent per cada pregunta. Retorna l'id del test. */
export async function saveFinishedTest(
  courseId: string,
  mode: StudyMode,
  title: string,
  questions: Question[],
  rawAnswers: Answer[],
  startedAt: string,
  timing?: { times: number[] },
): Promise<string> {
  const sessionId = newId()
  const answers = rawAnswers.map(normalize)
  // Des de la pestanya General: cada intent va a l'assignatura de la seva pregunta. El test es queda a
  // l'assignatura si totes les preguntes en són; si en barreja (o és el Repàs diari de General), va a General.
  const general = courseId === GENERAL_ID
  if (general && mode !== 'repas-diari' && mode !== 'contrarellotge') {
    const own = new Set(questions.map((q) => q.courseId))
    if (own.size === 1) courseId = [...own][0]
  }
  const now = new Date().toISOString()
  const attempts: Attempt[] = questions.map((q, i) => ({
    id: newId(),
    courseId: general ? q.courseId : courseId,
    sessionId,
    questionId: q.id,
    topicId: q.topicId,
    subtopicId: q.subtopicId,
    concept: q.concept,
    mode,
    chosenIndex: answers[i],
    // Les preguntes sense resposta no compten com a encert.
    correct: isRight(q, answers[i]),
    date: now,
  }))
  const session: TestSession = {
    id: sessionId,
    courseId,
    mode,
    title,
    startedAt,
    finishedAt: now,
    questionIds: questions.map((q) => q.id),
    answers,
    correctCount: attempts.filter((a) => a.correct).length,
    total: questions.length,
    snapshot: questions,
    ...(timing ? { times: timing.times, timeMs: timing.times.reduce((a, b) => a + b, 0) } : {}),
  }
  await db.transaction('rw', [db.sessions, db.attempts], async () => {
    await db.sessions.add(session)
    await db.attempts.bulkAdd(attempts)
  })
  return sessionId
}
