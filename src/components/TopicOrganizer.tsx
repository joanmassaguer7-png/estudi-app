import { useState } from 'react'
import type { Exam, Topic } from '../data/types'
import { db, setSetting } from '../data/db'
import { addChapter, chaptersKey, groupByChapter, moveTopic, removeChapter, renameChapter, type ChapterConfig } from '../logic/chapters'

/**
 * Mode d'edició dels temes: cada tema té uns botons per triar a quin capítol va (un de sol)
 * o a quins exàmens entra (cap, un o diversos). Els canvis es guarden de seguida.
 */
export function TopicOrganizer({ mode, courseId, topics, cfg, exams, onDone }: {
  mode: 'chapters' | 'exams'
  courseId: string
  topics: Topic[]
  cfg: ChapterConfig
  exams: Exam[]
  onDone: () => void
}) {
  const [renaming, setRenaming] = useState<string | null>(null)
  const save = (next: ChapterConfig) => setSetting(chaptersKey(courseId), next)
  const groups = groupByChapter(topics, cfg)

  async function toggleExam(e: Exam, topicId: string) {
    const topicIds = e.topicIds.includes(topicId) ? e.topicIds.filter((id) => id !== topicId) : [...e.topicIds, topicId]
    await db.exams.update(e.id, { topicIds })
  }

  return (
    <div className="organizer">
      <p className="organizer-help">
        {mode === 'chapters'
          ? 'Toca el capítol on vols cada tema. Pots crear capítols nous i canviar-los el nom.'
          : 'Marca a quins exàmens entra cada tema. Un tema pot entrar en més d’un examen, o en cap.'}
      </p>

      {mode === 'chapters' && (
        <div className="organizer-chapters">
          {groups.map((g) => (
            <div key={g.key} className="organizer-chapter">
              {renaming === g.key ? (
                <input
                  className="organizer-name"
                  autoFocus
                  defaultValue={g.name}
                  aria-label="Nom del capítol"
                  onBlur={(e) => {
                    const v = e.target.value.trim()
                    if (v) save(renameChapter(cfg, g.key, v))
                    setRenaming(null)
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                />
              ) : (
                <button className="link-btn" onClick={() => g.key !== '-' && setRenaming(g.key)} disabled={g.key === '-'}>
                  {g.name} <small>({g.topics.length})</small> {g.key !== '-' && <span aria-hidden="true">✎</span>}
                </button>
              )}
              {g.topics.length === 0 && g.key !== '-' && (
                <button className="link-btn danger" onClick={() => save(removeChapter(cfg, topics, g.key))}>
                  Treure
                </button>
              )}
            </div>
          ))}
          <button className="secondary-btn small-btn" onClick={() => save(addChapter(cfg, topics).cfg)}>
            + Capítol nou
          </button>
        </div>
      )}

      <ul className="organizer-list">
        {topics.map((t) => (
          <li key={t.id} className="organizer-row">
            <div className="organizer-topic">
              <span className="topic-number">{t.number}</span>
              <span>{t.title}</span>
            </div>
            <div className="organizer-chips" role="group" aria-label={mode === 'chapters' ? `Capítol del tema ${t.number}` : `Exàmens del tema ${t.number}`}>
              {mode === 'chapters'
                ? groups.map((g) => {
                    const on = g.topics.some((x) => x.id === t.id)
                    return (
                      <button key={g.key} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => !on && save(moveTopic(cfg, t, g.key))}>
                        {g.name}
                      </button>
                    )
                  })
                : exams.map((e) => {
                    const on = e.topicIds.includes(t.id)
                    return (
                      <button key={e.id} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => toggleExam(e, t.id)}>
                        {e.title}
                      </button>
                    )
                  })}
            </div>
          </li>
        ))}
      </ul>

      <div className="dock">
        <button className="primary-btn wide" onClick={onDone}>
          Fet
        </button>
      </div>
    </div>
  )
}
