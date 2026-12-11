import type { Mascot, Skin } from './types'

const cop = (m: Mascot) => m.species === 'robot'
const a = (m: Mascot) => (m.female ? 'la ' : 'en ') + m.name
const A = (m: Mascot) => (m.female ? 'La ' : 'En ') + m.name

/** «Codi Secret»: personatges del barri digital (delinqüents i un robot policia) i en Gu-Ben, l'agent misteriós, de guia. */
export const codiSecret: Skin = {
  id: 'codi-secret',
  appName: 'Codi Secret',
  dbName: 'codi-secret',
  storagePrefix: 'codi-secret',
  themeColors: { light: '#3446c9', dark: '#141829' },
  mascots: [
    { id: 'poli', name: 'Poli', species: 'robot', day: 'Dilluns', short: 'Dl', description: 'Robot policia que vigila el barri digital' },
    { id: 'pen', name: 'Pen', species: 'agent', day: 'Dimarts', short: 'Dt', description: 'Traficant amb la gavardina plena de llapis USB' },
    { id: 'canya', name: 'Canya', species: 'agent', female: true, day: 'Dimecres', short: 'Dc', description: 'Pescadora de contrasenyes' },
    { id: 'root', name: 'Root', species: 'agent', day: 'Dijous', short: 'Dj', description: 'Hacker amb caputxa i ulleres plenes de codi' },
    { id: 'troia', name: 'Troià', species: 'agent', day: 'Divendres', short: 'Dv', description: 'Soldat de Troia: entra amagat dins dels regals' },
    { id: 'zero', name: 'Zero', species: 'agent', day: 'Dissabte', short: 'Ds', description: 'Ningú no li ha vist mai la cara: ataca les vulnerabilitats de dia zero' },
    { id: 'bug', name: 'Bug', species: 'agent', day: 'Diumenge', short: 'Dg', description: 'Pres número 404: s’escapa per qualsevol forat del codi' },
  ],
  guide: { withArticle: 'en Gu-Ben', WithArticle: 'En Gu-Ben', name: 'Gu-Ben', of: 'd’en Gu-Ben' },
  nameSetup: {
    hello: 'Hola! Soc en Gu-Ben, de l’Agència.',
    ask: 'Seré el teu company de missió mentre estudies. Com et dius, agent?',
    nice: (n) => `Encantat, agent ${n}!`,
    after: 'Som-hi, que tenim missions pendents.',
  },
  treat: (m) => (m.species === 'robot' ? 'el cargol' : 'el cafè'),
  capture: {
    ask: (m) => (cop(m) ? `Avui ${a(m)} es mereix l’estrella de xèrif.` : `Has acorralat ${a(m)}! Posa-li les manilles.`),
    hint: (m) => (cop(m) ? 'Arrossega l’estrella fins al seu pit.' : 'Arrossega les manilles fins a les seves mans.'),
    done: (m) => (cop(m) ? `${A(m)} ja llueix l’estrella de xèrif. Fins demà!` : `${m.female ? 'Capturada' : 'Capturat'}! ${A(m)} ja és entre reixes. Fins demà!`),
    home: (m) => (cop(m) ? `${A(m)} ja llueix l’estrella de xèrif.` : `${A(m)} ja és entre reixes.`),
    label: (m) => (cop(m) ? `Posar l’estrella de xèrif a ${a(m)} i tancar` : `Posar les manilles a ${a(m)} i tancar`),
    minScore: 0.6,
    escaped: (m, pct) =>
      cop(m)
        ? `No l’has ajudat! Per guanyar-se l’estrella de xèrif, ${a(m)} necessitava que encertessis un 60 % de les preguntes i n’has encertat un ${pct} %. Demà tens una altra oportunitat.`
        : `${A(m)} s’ha escapat! Per ${m.female ? 'atrapar-la' : 'atrapar-lo'} calia encertar un 60 % de les preguntes i n’has encertat un ${pct} %. Demà tens una altra oportunitat.`,
    escapedStamp: (m) => (cop(m) ? 'No l’has ajudat' : 'S’ha escapat'),
    escapedHome: (m) => (cop(m) ? `No l’has ajudat: ${a(m)} necessitava un 60 % d’encerts.` : `${A(m)} s’ha escapat: calia un 60 % d’encerts.`),
  },
  groupTreat: 'la insígnia',
  groupTreatA: 'una insígnia',
  crew: 'els personatges',
  token: { one: 'bateria', many: 'bateries', parts: 'cel·la a cel·la, de baix a dalt' },
  demoCourse: 'Incidents de ciberseguretat',
  demoTopics: [
    { n: '1', t: 'Principis generals de la ciberseguretat', short: 'Principis', subs: ['1.1 La ciberseguretat i la seva història', '1.2 La tríada CIA'] },
    { n: '2', t: 'Detecció d’incidents', short: 'Detecció', subs: ['2.1 Indicadors de compromís', '2.2 Monitoratge i alertes'] },
    { n: '3', t: 'Resposta a incidents', short: 'Resposta', subs: [] },
    { n: '4', t: 'Anàlisi forense', short: 'Forense', subs: [] },
  ],
  voice: {
    today: (m) => (cop(m) ? `Avui patrulles amb ${a(m)}.` : `Avui vas darrere ${a(m)}.`),
    now: (m) => (cop(m) ? `${A(m)} et necessita de patrulla: 10 preguntes i llestos.` : `${A(m)} ronda pel barri: 10 preguntes i ${m.female ? 'la' : 'el'} captures.`),
    late: (m) => (cop(m) ? `${A(m)} espera reforços… Només són 10 preguntes. Som-hi?` : `${A(m)} se t’escapa… Només són 10 preguntes. Som-hi?`),
    lateTitle: (m) => (cop(m) ? `${A(m)} espera reforços` : `${A(m)} se t’escapa`),
    lateHome: (m) => (cop(m) ? `${A(m)} espera reforços: encara no l’has fet.` : `${A(m)} se t’escapa: encara no l’has fet.`),
  },
  tutorial: {
    hola: {
      title: 'Hola, soc en Gu-Ben!',
      steps: {
        0: { say: 'Hola, agent {nom}! Soc en Gu-Ben. Ningú no sap què hi ha sota aquest barret, però t’acompanyaré en la teva primera missió: aprendre a fer servir l’app.' },
        1: { say: 'Aquí estudies per assignatures. A dalt de tot tens una pestanya per a cada una i el botó per afegir-ne més. Cada assignatura té el seu Repàs diari, tests, errors i exàmens, i els seus temes i subtemes, com els expedients d’una investigació. Quan en tinguis dues, apareixerà també la pestanya General, amb totes juntes.' },
      },
    },
    mascotes: {
      title: 'Delinqüents i manilles',
      summary: 'Un personatge per a cada dia i la ratxa',
      steps: {
        0: { say: 'Et presento el barri digital: traficants de dades, pescadors de contrasenyes, un soldat de Troia, un pres fugat… i en Poli, que els vigila. Cada dia de la setmana en ronda un per aquí.' },
        1: { say: 'Toca el personatge d’avui per conèixer-lo.', task: 'Toca el personatge d’avui' },
        3: { say: 'Cada Repàs diari que acabes és una captura. Arrossega les manilles fins a les mans del delinqüent del dia.', task: 'Posa-li les manilles' },
        4: { say: 'Capturat! Però compte: si al repàs no encertes almenys un 60 % de les preguntes, s’escapa. I els dilluns, si arribes al 60 %, en Poli es guanya l’estrella de xèrif.' },
      },
    },
    trivial: {
      title: 'El Trivial de la bateria',
      summary: 'Carrega la bateria subtema a subtema',
      steps: {
        0: { say: 'El Trivial és el meu joc preferit. Cada cel·la de la bateria és un subtema: es carrega de baix a dalt.' },
        2: { say: 'Si el tema té més de cinc subtemes, surt una altra bateria. Carrega tota la primera!', task: 'Carrega tota la primera bateria' },
      },
    },
    avisos: {
      steps: {
        1: { say: 'A l’hora triada, el personatge del dia t’avisa content. Mira-ho.' },
        2: { say: 'Però si passen dues hores i encara no l’has fet…', task: 'Toca el segon avís' },
        3: { say: 'Si ja l’has fet, no t’avisa. Un detall: l’avís de l’app depèn del navegador i pot arribar més tard. El del calendari és el que sona puntual.' },
      },
    },
  },
  course: { one: 'assignatura', many: 'assignatures', the: 'l’assignatura', a: 'una assignatura', none: 'cap assignatura', add: 'Afegir assignatura', added: 'Assignatura afegida', newOne: 'Assignatura nova', which: 'A quina assignatura l’afegeixo?' },
  alwaysShowCourses: true,
  welcome: 'Soc en Gu-Ben. En pocs minuts sabràs fer-ho tot.',
}
