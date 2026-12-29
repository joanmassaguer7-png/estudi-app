import { useEffect, useRef, useState } from 'react'
import { FigurePick, isFigure } from '../components/FigurePick'
import { type Answer, isMulti, toggle } from '../logic/answers'
import { saveFinishedTest } from '../data/sessions'
import { formatTime, TRIAL_SECONDS } from '../logic/select'
import type { Navigate, PlannedTest } from '../nav'
import { CloseIcon, StopwatchIcon } from '../components/icons'
import { Modal } from '../components/ui'

const LETTERS = 'ABCDEFGH'
const LIMIT = TRIAL_SECONDS * 1000

/**
 * Contrarellotge: 20 s per pregunta. En tocar una resposta es passa a la següent (sense tornar enrere);
 * si s'acaba el temps, compta com a no resposta. Es guarda el temps de cada pregunta per desempatar.
 */
export function TimeTrial({ courseId, test, go }: { courseId: string; test: PlannedTest; go: Navigate }) {
  const n = test.questions.length
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [now, setNow] = useState(() => performance.now())
  const [exit, setExit] = useState(false)
  const answers = useRef<Answer[]>(Array(n).fill(null))
  // Preguntes de caselles: opcions marcades abans de confirmar.
  const [picked, setPicked] = useState<number[]>([])
  const times = useRef<number[]>(Array(n).fill(LIMIT))
  const qStart = useRef(performance.now())
  const startedAt = useRef(new Date().toISOString())
  const done = useRef(false)

  const elapsed = Math.min(LIMIT, now - qStart.current)
  const left = Math.max(0, LIMIT - elapsed)
  const total = times.current.slice(0, index).reduce((a, b) => a + b, 0) + (chosen === null ? elapsed : times.current[index])

  async function advance() {
    if (index + 1 < n) {
      qStart.current = performance.now()
      setChosen(null)
      setPicked([])
      setIndex(index + 1)
      return
    }
    if (done.current) return
    done.current = true
    const sessionId = await saveFinishedTest(courseId, test.mode, test.title, test.questions, answers.current, startedAt.current, { times: times.current })
    go({ name: 'summary', sessionId })
  }

  function answer(i: Answer) {
    if (chosen !== null || done.current) return
    times.current[index] = i === null ? LIMIT : Math.min(LIMIT, Math.round(performance.now() - qStart.current))
    answers.current[index] = i
    setChosen(i === null ? -1 : Array.isArray(i) ? -2 : i)
    // Un instant per veure què has tocat; aquest temps ja no compta.
    window.setTimeout(advance, i === null ? 600 : 260)
  }

  // Rellotge: es refresca unes 10 vegades per segon i, si arriba a zero, salta sol.
  useEffect(() => {
    if (chosen !== null) return
    const id = window.setInterval(() => {
      const t = performance.now()
      setNow(t)
      // Si s'acaba el temps amb caselles marcades, compta el que hi ha marcat.
      if (t - qStart.current >= LIMIT) answer(picked.length ? picked : null)
    }, 100)
    return () => window.clearInterval(id)
  })

  const q = test.questions[index]
  const secs = Math.ceil(left / 1000)
  return (
    <div className="screen test-screen trial">
      <header className="test-header">
        <div className="test-heading">
          <span className="test-title">{test.title}</span>
          <span className="test-count">
            Pregunta {index + 1} de {n} · <StopwatchIcon size={13} /> {formatTime(total)}
          </span>
        </div>
        <button className="icon-btn" onClick={() => setExit(true)} aria-label="Sortir del contrarellotge">
          <CloseIcon />
        </button>
      </header>

      <div className={`trial-clock ${secs <= 5 ? 'hurry' : ''}`} role="timer" aria-label={`${secs} segons`}>
        <div className="trial-bar" style={{ width: `${(left / LIMIT) * 100}%` }} />
        <span className="trial-secs">{chosen === -1 ? 'Temps!' : `${secs} s`}</span>
      </div>

      <div key={index} className="question-block fwd">
        <h2 className="question">{q.text}</h2>
        {isMulti(q) && <p className="multi-hint">Marca totes les correctes (una o dues) i toca «Fet».</p>}
        {isFigure(q) && <FigurePick q={q} chosen={typeof chosen === 'number' && chosen >= 0 ? chosen : null} onPick={(i) => answer(i)} disabled={chosen !== null} />}
        <div className={`options ${isMulti(q) ? 'multi' : ''}`} hidden={isFigure(q)}>
          {q.options.map((opt, i) => {
            const on = isMulti(q) ? picked.includes(i) : chosen === i
            return (
              <button
                key={i}
                className={`option ${on ? 'selected' : ''}`}
                onClick={() => (isMulti(q) ? setPicked(toggle(picked, i)) : answer(i))}
                disabled={chosen !== null}
                aria-pressed={isMulti(q) ? on : undefined}
              >
                <span className="option-letter">{isMulti(q) && on ? '✓' : LETTERS[i]}</span>
                <span className="option-text">{opt}</span>
              </button>
            )
          })}
        </div>
        {isMulti(q) && (
          <div className="dock">
            <button className="primary-btn wide trial-done" disabled={picked.length === 0 || chosen !== null} onClick={() => answer(picked)}>
              Fet
            </button>
          </div>
        )}
      </div>

      {exit && (
        <Modal onClose={() => setExit(false)}>
          <h3>Vols abandonar el contrarellotge?</h3>
          <p>El rellotge no s’atura, i si surts no comptarà a la classificació.</p>
          <div className="modal-actions">
            <button className="secondary-btn" onClick={() => setExit(false)}>
              Continuar
            </button>
            <button className="danger-btn" onClick={() => go({ name: 'home' })}>
              Sortir
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
