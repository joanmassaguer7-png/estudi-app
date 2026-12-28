import type React from 'react'
import { figureOf } from '../figures'
import type { Question } from '../data/types'

/**
 * Pregunta de «toca a la imatge»: cada opció és una regió del dibuix (q.regions[i] és l'id de la regió de l'opció i).
 * Mentre es respon, només es ressalta la regió tocada, sense dir-ne el nom (si no, es podria anar provant).
 * A la revisió (`reveal`), la correcta surt en verd i la triada, si és errònia, en vermell.
 */
export function FigurePick({ q, chosen, onPick, reveal = false, disabled = false }: {
  q: Pick<Question, 'figure' | 'figureView' | 'regions' | 'correctIndex' | 'options'>
  chosen: number | null
  onPick?: (i: number) => void
  reveal?: boolean
  disabled?: boolean
}) {
  const fig = figureOf(q.figure)
  if (!fig || !q.regions) return null
  const viewBox = (q.figureView && fig.views[q.figureView]) || fig.viewBox
  const optionOf = (regionId: string) => q.regions!.indexOf(regionId)
  return (
    <figure className={`figure-pick ${fig.style ?? ''}`}>
      <svg viewBox={viewBox} role="group" aria-label={fig.title}>
        {fig.outline && <path d={fig.outline} className="fig-outline" />}
        {fig.under && <path d={fig.under} className="fig-under" />}
        {fig.regions.map((r) => {
          const i = optionOf(r.id)
          const cls = reveal
            ? i === q.correctIndex
              ? 'right'
              : i === chosen
                ? 'wrong'
                : ''
            : i === chosen
              ? 'on'
              : ''
          return (
            <path
              key={r.id}
              d={r.d}
              fillRule="evenodd"
              className={`fig-region ${cls}`}
              style={r.tone ? ({ '--tone': r.tone } as React.CSSProperties) : undefined}
              onClick={() => !disabled && i >= 0 && onPick?.(i)}
              role={onPick && !disabled ? 'button' : undefined}
              aria-label={reveal ? r.label : undefined}
            >
              {reveal && <title>{r.label}</title>}
            </path>
          )
        })}
        {fig.detail && <path d={fig.detail} className="fig-detail" />}
        {fig.fine && <path d={fig.fine} className="fig-detail fine" />}
      </svg>
      {fig.credit && <small className="fig-credit">{fig.credit}</small>}
      {reveal && (
        <figcaption>
          <span className="fig-key right" /> {q.options[q.correctIndex]}
          {chosen !== null && chosen !== q.correctIndex && (
            <>
              {' '}
              · <span className="fig-key wrong" /> Vas tocar: {q.options[chosen] ?? '—'}
            </>
          )}
        </figcaption>
      )}
    </figure>
  )
}

export const isFigure = (q: Pick<Question, 'figure' | 'regions'>) => !!q.figure && !!q.regions && !!figureOf(q.figure)
