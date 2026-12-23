// Capítols: grups de temes dins d'un curs. Per defecte surten del número del tema («2.1» → capítol 2),
// però l'usuari els pot reorganitzar (moure temes, crear i reanomenar capítols). Els canvis es guarden
// al dispositiu, al paràmetre `capitols:<curs>`, i no toquen el temari ni l'historial.
import type { Topic } from '../data/types'

export interface ChapterConfig {
  /** Ordre dels capítols (claus). */
  order: string[]
  /** Nom de cada capítol (clau → nom). */
  names: Record<string, string>
  /** Tema → capítol, quan l'usuari l'ha mogut. */
  assign: Record<string, string>
}

export const chaptersKey = (courseId: string) => `capitols:${courseId}`
export const EMPTY_CHAPTERS: ChapterConfig = { order: [], names: {}, assign: {} }
/** Clau dels temes sense capítol. */
export const NO_CHAPTER = '-'

/** Capítol per defecte segons el número del tema («2.1» → «2»). */
export const defaultChapter = (t: Pick<Topic, 'number'>) => (t.number.includes('.') ? t.number.split('.')[0] : NO_CHAPTER)

export const chapterOfTopic = (t: Topic, cfg: ChapterConfig) => cfg.assign[t.id] ?? defaultChapter(t)

export function chapterName(key: string, cfg: ChapterConfig) {
  if (cfg.names[key]) return cfg.names[key]
  return key === NO_CHAPTER ? 'Sense capítol' : /^\d+$/.test(key) ? `Capítol ${key}` : 'Capítol nou'
}

/** Capítols en ordre: els de la configuració i després els que surten dels temes (numèrics, de menor a major). */
export function chapterList(topics: Topic[], cfg: ChapterConfig): string[] {
  const used = topics.map((t) => chapterOfTopic(t, cfg))
  const extra = [...new Set(used)].filter((k) => !cfg.order.includes(k))
  extra.sort((a, b) => (a === NO_CHAPTER ? 1 : b === NO_CHAPTER ? -1 : Number(a) - Number(b) || a.localeCompare(b)))
  const list = [...cfg.order, ...extra]
  // Els temes sense capítol, sempre al final.
  return [...list.filter((k) => k !== NO_CHAPTER), ...(list.includes(NO_CHAPTER) ? [NO_CHAPTER] : [])]
}

/** Agrupa els temes per capítol, en ordre. Inclou els capítols buits (per poder-hi moure temes). */
export function groupByChapter(topics: Topic[], cfg: ChapterConfig) {
  return chapterList(topics, cfg).map((key) => ({ key, name: chapterName(key, cfg), topics: topics.filter((t) => chapterOfTopic(t, cfg) === key) }))
}

/** Hi ha capítols de debò (més d'un grup o algun capítol amb nom)? Si no, la llista es mostra sense títols. */
export const hasChapters = (topics: Topic[], cfg: ChapterConfig) => chapterList(topics, cfg).some((k) => k !== NO_CHAPTER)

export function moveTopic(cfg: ChapterConfig, topic: Topic, key: string): ChapterConfig {
  const assign = { ...cfg.assign }
  if (key === defaultChapter(topic)) delete assign[topic.id]
  else assign[topic.id] = key
  return { ...cfg, assign, order: cfg.order.includes(key) ? cfg.order : [...cfg.order, key] }
}

export function addChapter(cfg: ChapterConfig, topics: Topic[]): { cfg: ChapterConfig; key: string } {
  const list = chapterList(topics, cfg)
  const nums = list.filter((k) => /^\d+$/.test(k)).map(Number)
  const next = String((nums.length ? Math.max(...nums) : 0) + 1)
  const key = list.includes(next) ? `c${Date.now()}` : next
  return { key, cfg: { ...cfg, order: [...list.filter((k) => k !== NO_CHAPTER), key], names: { ...cfg.names, [key]: `Capítol ${next}` } } }
}

export function renameChapter(cfg: ChapterConfig, key: string, name: string): ChapterConfig {
  return { ...cfg, names: { ...cfg.names, [key]: name } }
}

/** Treu un capítol buit (o hi deixa els temes sense capítol). */
export function removeChapter(cfg: ChapterConfig, topics: Topic[], key: string): ChapterConfig {
  let next: ChapterConfig = { ...cfg, order: cfg.order.filter((k) => k !== key), names: { ...cfg.names } }
  delete next.names[key]
  for (const t of topics) if (chapterOfTopic(t, cfg) === key) next = moveTopic(next, t, NO_CHAPTER)
  return next
}
