// Respostes: una opció (número), diverses opcions (llista) o cap (null).
// Les preguntes amb `correctIndexes` són d'«una o dues correctes», com als exàmens reals:
// es contesten marcant caselles i només compten com a encert si es marquen totes les correctes i cap més.
import type { Question } from '../data/types'

export type Answer = number | number[] | null

/** La pregunta es contesta amb caselles (una o més correctes). */
export const isMulti = (q: Pick<Question, 'correctIndexes'>) => Array.isArray(q.correctIndexes) && q.correctIndexes.length > 0

/** Índexs de les opcions correctes. */
export const correctSet = (q: Pick<Question, 'correctIndex' | 'correctIndexes'>): number[] =>
  isMulti(q) ? [...q.correctIndexes!].sort((a, b) => a - b) : [q.correctIndex]

/** Opcions marcades com a llista. */
export const chosenSet = (a: Answer): number[] => (a === null ? [] : Array.isArray(a) ? [...a].sort((x, y) => x - y) : [a])

/** Hi ha resposta (una llista buida compta com a no resposta). */
export const hasAnswer = (a: Answer) => chosenSet(a).length > 0

/** La resposta és correcta: les mateixes opcions que les correctes, ni més ni menys. */
export function isRight(q: Pick<Question, 'correctIndex' | 'correctIndexes'>, a: Answer): boolean {
  const c = correctSet(q), s = chosenSet(a)
  return s.length === c.length && s.every((x, i) => x === c[i])
}

/** Marca o desmarca una opció d'una resposta de caselles. */
export function toggle(a: Answer, option: number): number[] {
  const s = chosenSet(a)
  return s.includes(option) ? s.filter((x) => x !== option) : [...s, option].sort((x, y) => x - y)
}

/** Resposta normalitzada per guardar: llista buida → null. */
export const normalize = (a: Answer): Answer => (Array.isArray(a) && a.length === 0 ? null : a)
