// Mascotes del Repàs diari: una per cada dia de la setmana. Les defineix cada aspecte (src/skins).
// Els dibuixos són a <carpeta de l'aspecte>/avisos/<id>-content.(svg|png) i <id>-trist.(svg|png).
// Important: skin-sw.js de cada aspecte en té una còpia per als avisos del service worker.

import { SKIN } from '../skins'
import type { Mascot } from '../skins'

export type { Mascot, Species } from '../skins'

/** De dilluns a diumenge (les de l'aspecte actiu). */
export const MASCOTS: Mascot[] = SKIN.mascots

/** La mascota d'un dia (getDay(): 0 = diumenge). */
export function mascotFor(date = new Date()): Mascot {
  return MASCOTS[(date.getDay() + 6) % 7]
}

export const mascotFace = (m: Mascot, mood: 'content' | 'trist', ext: 'svg' | 'png' = 'svg') =>
  `${import.meta.env.BASE_URL}avisos/${m.id}-${mood}.${ext}`

/** «en Duke» / «la Kira». */
export const withArticle = (m: Mascot) => `${m.female ? 'la' : 'en'} ${m.name}`
/** «En Duke» / «La Kira» (a l'inici de frase). */
export const WithArticle = (m: Mascot) => `${m.female ? 'La' : 'En'} ${m.name}`
/** «content»/«contenta», «trist»/«trista». */
export const adj = (m: Mascot, word: 'content' | 'trist') => (m.female ? (word === 'content' ? 'contenta' : 'trista') : word)
