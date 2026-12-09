import { codiSecret } from './codiSecret'
import { guada } from './guada'
import type { Skin } from './types'

export type { Mascot, Skin, SkinId, Species } from './types'

declare global {
  interface Window {
    /** El posa l'index.html de cada carpeta d'aspecte (vegeu scripts/skins.mjs). */
    __SKIN__?: string
  }
}

function pick(): string {
  if (typeof window === 'undefined') return 'guada'
  if (window.__SKIN__) return window.__SKIN__
  // Només en desenvolupament: ?aspecte=codi-secret per provar-lo sense carpeta pròpia.
  if (import.meta.env.DEV) return new URLSearchParams(location.search).get('aspecte') ?? 'guada'
  return 'guada'
}

const ALL: Record<string, Skin> = { guada, 'codi-secret': codiSecret }
export const SKIN: Skin = ALL[pick()] ?? guada
export const isSkin = (id: Skin['id']) => SKIN.id === id
