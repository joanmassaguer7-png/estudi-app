// Dibuixos per a les preguntes de «toca a la imatge» (originals i esquemàtics, generats per scripts/figures.py).
import data from './figures.json'

export interface FigureRegion {
  id: string
  label: string
  d: string
  /** Color de base de la regió (p. ex. la medul·la groga o el cartílag blavós) */
  tone?: string
}
export interface Figure {
  title: string
  viewBox: string
  regions: FigureRegion[]
  /** Traços de detall (no es poden tocar): relleus, forats, textura */
  detail?: string
  fine?: string
  /** Enquadraments (viewBox) per ampliar una part: cap, membre toràcic, membre pelvià… */
  views: Record<string, string>
}

export const FIGURES = data as unknown as Record<string, Figure>
export const figureOf = (id?: string) => (id ? FIGURES[id] : undefined)
