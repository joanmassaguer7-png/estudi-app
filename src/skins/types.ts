// Aspectes («skins») de l'app: la mateixa app amb noms, dibuixos, colors i textos propis per a cada persona.
// Cada aspecte es publica en una carpeta pròpia (vegeu scripts/skins.mjs) i desa les dades a part.

export type SkinId = 'guada' | 'codi-secret'
export type Species = 'gos' | 'gat' | 'robot' | 'agent'

export interface Mascot {
  id: string
  name: string
  species: Species
  /** Per als articles i adjectius: «en Duke està content», «la Kira està contenta». */
  female?: boolean
  day: string
  short: string
  description: string
}

/** Textos d'un capítol del tutorial que canvien en aquest aspecte (pas → text nou). */
export interface TutorialOverride {
  title?: string
  summary?: string
  steps?: Record<number, { say?: string; task?: string }>
}

export interface Skin {
  id: SkinId
  /** Nom de l'app (títol de la pestanya i de la pantalla d'inici). */
  appName: string
  /** Base de dades i prefix de les dades locals: cada aspecte té les seves. */
  dbName: string
  storagePrefix: string
  themeColors: { light: string; dark: string }
  mascots: Mascot[]
  guide: {
    /** «la Guada Vet» / «en Gu-Ben» */
    withArticle: string
    WithArticle: string
    /** Nom curt: «Guada» / «Gu-Ben» */
    name: string
    /** «de la Guada Vet» / «d’en Gu-Ben» */
    of: string
  }
  /** Primera pantalla: la guia es presenta i demana el nom. */
  nameSetup: { hello: string; ask: string; nice: (name: string) => string; after: string }
  /** Premi del Repàs diari segons l'espècie: «la galeta», «el cargol», «el cafè». */
  treat: (m: Mascot) => string
  /**
   * Opcional: en acabar el Repàs diari, en lloc de donar un premi a la cara, s'arrosseguen unes manilles
   * fins a les mans del personatge del dia (els robots, que són policies, les reben per anar de patrulla).
   */
  capture?: {
    ask: (m: Mascot) => string
    hint: (m: Mascot) => string
    done: (m: Mascot) => string
    home: (m: Mascot) => string
    label: (m: Mascot) => string
    /** Encerts mínims (0-1) per capturar el delinqüent; per sota, s'escapa. */
    minScore: number
    escaped: (m: Mascot, pct: number) => string
    escapedStamp: (m: Mascot) => string
    escapedHome: (m: Mascot) => string
  }
  /** Premi de grup de la felicitació d'examen: «la galeta», «una galeta». */
  groupTreat: string
  groupTreatA: string
  /** Com s'anomenen les mascotes en grup: «les mascotes» / «els agents». */
  crew: string
  /** Símbol del Trivial i de les ratxes: «petjada» / «bateria». */
  token: { one: string; many: string; parts: string }
  /** Curs i temes d'exemple de les demos del tutorial (`short`: nom curt per a les demos petites). */
  demoCourse: string
  demoTopics: { n: string; t: string; short: string; subs: string[] }[]
  /** Com parla del personatge del dia (avisos, inici i finestra del Repàs diari). */
  voice: {
    today: (m: Mascot) => string
    now: (m: Mascot) => string
    late: (m: Mascot) => string
    lateTitle: (m: Mascot) => string
    lateHome: (m: Mascot) => string
  }
  tutorial: Record<string, TutorialOverride>
  /** Com s'anomenen els cursos en aquest aspecte. */
  course: { one: string; many: string; the: string; a: string; none: string; add: string; added: string; newOne: string; which: string }
  /** El selector de cursos de l'inici surt sempre (encara que només n'hi hagi un). */
  alwaysShowCourses: boolean
  /** Nota sobre els avisos al tutorial (Chrome a Android, Safari a iPhone). */
  welcome: string
}
