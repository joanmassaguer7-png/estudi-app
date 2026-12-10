import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { createCourse, db, GENERAL_ID, setActiveCourse } from '../data/db'
import { dayKey } from '../logic/daily'
import { SKIN } from '../skins'
import { Modal, useToast } from './ui'

/**
 * Selector de cursos (assignatures) de dalt de tot de l'inici.
 * Cada curs té el seu Repàs diari, tests, corones, errors i exàmens; aquí es canvia d'un a l'altre.
 * Una marca ✓ indica els que ja tenen el Repàs diari fet avui.
 */
export function CourseBar({ courseId }: { courseId: string }) {
  const toast = useToast()
  const [adding, setAdding] = useState<string | null>(null)
  const info = useLiveQuery(async () => {
    const [courses, sessions] = await Promise.all([db.courses.toArray(), db.sessions.toArray()])
    const today = dayKey(new Date())
    const done = new Set(sessions.filter((s) => s.mode === 'repas-diari' && dayKey(new Date(s.finishedAt)) === today).map((s) => s.courseId))
    return { courses: courses.sort((a, b) => a.title.localeCompare(b.title, 'ca')), done }
  }, [])
  if (!info) return null
  if (!SKIN.alwaysShowCourses && info.courses.length < 2) return null

  async function add() {
    const title = (adding ?? '').trim()
    if (!title) return
    await createCourse(title)
    setAdding(null)
    toast(`${SKIN.course.added}: «${title}». Ara importa-hi les preguntes des de ⚙️ Gestionar.`)
  }

  return (
    <>
      <nav className="course-bar" aria-label={SKIN.course.many}>
        {info.courses.length > 1 && (
          <button
            className={`course-chip general ${courseId === GENERAL_ID ? 'on' : ''}`}
            onClick={() => setActiveCourse(GENERAL_ID)}
            aria-pressed={courseId === GENERAL_ID}
            title={`Totes les ${SKIN.course.many} juntes`}
          >
            General
            {info.done.has(GENERAL_ID) && (
              <span className="course-done" aria-label="Repàs diari fet avui">
                ✓
              </span>
            )}
          </button>
        )}
        {info.courses.map((c) => (
          <button
            key={c.id}
            className={`course-chip ${c.id === courseId ? 'on' : ''}`}
            onClick={() => setActiveCourse(c.id)}
            aria-pressed={c.id === courseId}
          >
            {c.title}
            {info.done.has(c.id) && (
              <span className="course-done" aria-label="Repàs diari fet avui">
                ✓
              </span>
            )}
          </button>
        ))}
        <button className="course-chip add" onClick={() => setAdding('')}>
          + {SKIN.course.add}
        </button>
      </nav>

      {adding !== null && (
        <Modal onClose={() => setAdding(null)}>
          <h3>{SKIN.course.add}</h3>
          <p className="muted small">
            Tindrà el seu propi Repàs diari, tests, errors, exàmens i estadístiques. Les preguntes s’hi afegeixen important un paquet a ⚙️ Gestionar.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void add()
            }}
          >
            <label className="field">
              <span>Nom</span>
              <input value={adding} onChange={(e) => setAdding(e.target.value)} maxLength={40} autoFocus placeholder="Per exemple: Xarxes" />
            </label>
            <div className="modal-actions">
              <button type="button" className="secondary-btn" onClick={() => setAdding(null)}>
                Cancel·lar
              </button>
              <button className="primary-btn" disabled={!adding.trim()}>
                Afegir
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
