import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { SKIN, type Species } from '../skins'
import { CoffeeTreat, Handcuffs, ScrewTreat, SheriffStar, Wrists } from './treats'
import { type Mascot, adj, mascotFace, withArticle, WithArticle } from '../data/mascots'
import { Modal } from './ui'
import { useAppSettings } from '../data/hooks'

/**
 * «Ja has fet el repàs d'avui!»: la mascota del dia espera el seu premi.
 * La galeta (un os per als gossos, un peixet per als gats) s'arrossega fins a la cara
 * de la mascota. Si es deixa anar lluny, torna al seu lloc. Amb el teclat, Enter la dona.
 */
export function TreatModal({ mascot, days, score, onClose }: { mascot: Mascot; days: number; score?: number; onClose: () => void }) {
  const capture = SKIN.capture
  // Codi Secret: amb menys encerts dels necessaris, el delinqüent s'escapa (i en Poli es queda sense estrella).
  if (capture && score !== undefined && score < capture.minScore)
    return <Escaped mascot={mascot} pct={Math.round(score * 100)} days={days} onClose={onClose} />
  return <Reward mascot={mascot} days={days} onClose={onClose} />
}

function Reward({ mascot, days, onClose }: { mascot: Mascot; days: number; onClose: () => void }) {
  const faceRef = useRef<HTMLImageElement>(null)
  // Amb manilles (SKIN.capture), el blanc són les mans; si no, la cara.
  const handsRef = useRef<HTMLDivElement>(null)
  const cap = SKIN.capture
  const cop = mascot.species === 'robot'
  // Amb manilles, el blanc són les mans; amb l'estrella de xèrif (en Poli), el pit.
  const cuffs = !!cap && !cop
  const biscuitRef = useRef<HTMLButtonElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [eating, setEating] = useState(false)
  const [nudge, setNudge] = useState(0)
  const name = useAppSettings()?.name

  function centerOf(el: Element) {
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }

  /** Porta la galeta fins a la boca i tanca després de l'animació. */
  function feed() {
    const target = cuffs ? handsRef.current : faceRef.current
    if (eating || !target || !biscuitRef.current) return
    const face = centerOf(target)
    const biscuit = centerOf(biscuitRef.current)
    // La posició actual ja inclou el desplaçament; hi sumem el que falta fins a la boca (o els canells).
    setOffset((o) => ({ x: o.x + face.x - biscuit.x, y: o.y + face.y - biscuit.y + (cuffs ? 0 : cap ? 34 : 20) }))
    setDragging(false)
    setEating(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(onClose, reduce ? 400 : cap ? 2200 : 1700)
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (eating) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }
    setDragging(true)
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!dragging || !start.current) return
    setOffset({ x: e.clientX - start.current.x, y: e.clientY - start.current.y })
  }

  function onPointerUp() {
    if (!dragging) return
    start.current = null
    const face = (cuffs ? handsRef.current : faceRef.current)?.getBoundingClientRect()
    const biscuit = biscuitRef.current ? centerOf(biscuitRef.current) : null
    const margin = 30
    const onFace =
      face &&
      biscuit &&
      biscuit.x > face.left - margin &&
      biscuit.x < face.right + margin &&
      biscuit.y > face.top - margin &&
      biscuit.y < face.bottom + margin
    if (onFace) return feed()
    // Massa lluny: la galeta torna al seu lloc i la mascota la reclama.
    setDragging(false)
    setOffset({ x: 0, y: 0 })
    setNudge((n) => n + 1)
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      feed()
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className={`treat ${eating ? 'eating' : ''} ${cap ? 'capture' : ''}`}>
        <div className="treat-stage">
          <img
            key={nudge}
            ref={faceRef}
            className={`treat-face ${nudge > 0 && !eating ? 'asking' : ''}`}
            src={mascotFace(mascot, cap && eating && !cop ? 'trist' : 'content')}
            alt={mascot.name}
            width={136}
            height={136}
          />
          {cuffs && (
            <div ref={handsRef} className="treat-hands">
              <Wrists cop={false} closed={eating} />
            </div>
          )}
          {cap && cop && eating && (
            <span className="sheriff-pinned" aria-hidden="true">
              <SheriffStar />
            </span>
          )}
          {cap && eating && (
            <span className={`treat-stamp ${cop ? 'gold' : ''}`} aria-hidden="true">
              {cop ? 'Xèrif!' : mascot.female ? 'Capturada' : 'Capturat'}
            </span>
          )}
          {eating && !cap && (
            <span className="treat-hearts" aria-hidden="true">
              <span>♥</span>
              <span>♥</span>
              <span>♥</span>
            </span>
          )}
        </div>
        <h3>{name ? `Molt bé, ${name}!` : 'Molt bé!'} Ja has fet el repàs d’avui!</h3>
        <p>
          {cap
            ? eating
              ? cap.done(mascot)
              : cap.ask(mascot)
            : eating
              ? `${WithArticle(mascot)} està molt ${adj(mascot, 'content')}. Fins demà!`
              : `Dona un premi a ${withArticle(mascot)}.`}
          {!eating && days > 1 && <span className="treat-streak"> Portes {days} dies seguits.</span>}
        </p>
        <p className="treat-hint" aria-hidden={eating}>
          {eating ? ' ' : cap ? cap.hint(mascot) : `Arrossega ${SKIN.treat(mascot)} fins a la seva cara.`}
        </p>
        <button
          ref={biscuitRef}
          className={`treat-btn ${mascot.species} ${dragging ? 'dragging' : ''}`}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px)${eating ? ' scale(0.25) rotate(-25deg)' : ''}` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          aria-label={cap ? cap.label(mascot) : `Donar ${SKIN.treat(mascot)} a ${withArticle(mascot)} i tancar`}
        >
          {cuffs ? <Handcuffs /> : cap ? <SheriffStar /> : <TreatFor species={mascot.species} />}
        </button>
      </div>
    </Modal>
  )
}

/** El delinqüent s'escapa: no hi ha manilles per arrossegar. */
function Escaped({ mascot, pct, days, onClose }: { mascot: Mascot; pct: number; days: number; onClose: () => void }) {
  const name = useAppSettings()?.name
  return (
    <Modal onClose={onClose}>
      <div className="treat escaped">
        <div className="treat-stage">
          <img
            className={`treat-face ${mascot.species === 'robot' ? 'let-down' : 'fleeing'}`}
            src={mascotFace(mascot, mascot.species === 'robot' ? 'trist' : 'content')}
            alt={mascot.name}
            width={136}
            height={136}
          />
          <span className="treat-stamp" aria-hidden="true">
            {SKIN.capture!.escapedStamp(mascot)}
          </span>
        </div>
        <h3>{name ? `${name}, ja` : 'Ja'} has fet el repàs d’avui, però…</h3>
        <p>
          {SKIN.capture!.escaped(mascot, pct)}
          {days > 1 && <span className="treat-streak"> La ratxa continua: {days} dies seguits.</span>}
        </p>
        <button className="primary-btn wide" onClick={onClose}>
          D’acord
        </button>
      </div>
    </Modal>
  )
}

/** El premi de cada espècie. */
function TreatFor({ species }: { species: Species }) {
  if (species === 'gos') return <BoneBiscuit />
  if (species === 'gat') return <FishBiscuit />
  if (species === 'robot') return <ScrewTreat />
  return <CoffeeTreat />
}

/** Galeta en forma d'os, per als gossos. */
function BoneBiscuit() {
  return (
    <svg className="biscuit" viewBox="0 0 240 90" aria-hidden="true">
      <path
        d="M44 18a20 20 0 0 1 34 10h84a20 20 0 1 1 34 17 20 20 0 1 1-34 17H78a20 20 0 1 1-34-17 20 20 0 0 1 0-27z"
        fill="#d9a066"
        stroke="#a8713c"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <g fill="#b9814a">
        <circle cx="96" cy="38" r="3" />
        <circle cx="118" cy="52" r="3" />
        <circle cx="140" cy="36" r="3" />
        <circle cx="152" cy="54" r="3" />
        <circle cx="84" cy="56" r="3" />
      </g>
    </svg>
  )
}

/** Galeta en forma de peixet, per als gats. */
function FishBiscuit() {
  return (
    <svg className="biscuit" viewBox="0 0 240 90" aria-hidden="true">
      <path
        d="M30 45c20-30 110-36 160 0 0 0 18-22 34-26-6 16-6 36 0 52-16-4-34-26-34-26-50 36-140 30-160 0z"
        fill="#e7a35c"
        stroke="#b5722f"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="62" cy="40" r="6" fill="#5a3315" />
      <path d="M100 26q10 19 0 38M124 26q10 19 0 38M176 32q8 13 0 26" fill="none" stroke="#c98843" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
