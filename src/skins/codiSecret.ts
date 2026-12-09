import type { Skin } from './types'

/** «Codi Secret»: personatges del barri digital (traficants i un robot policia) i en Gu-Ben, l'agent misteriós, de guia. */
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
    { id: 'troia', name: 'Troià', species: 'agent', day: 'Divendres', short: 'Dv', description: 'Porta un cavallet de regal… sospitós' },
    { id: 'cookie', name: 'Cookie', species: 'agent', female: true, day: 'Dissabte', short: 'Ds', description: 'Venedora de galetes que et segueixen' },
    { id: 'bot', name: 'Bot', species: 'robot', day: 'Diumenge', short: 'Dg', description: 'Robot de botnet amb antifaç' },
  ],
  guide: { withArticle: 'en Gu-Ben', WithArticle: 'En Gu-Ben', name: 'Gu-Ben', of: 'd’en Gu-Ben' },
  nameSetup: {
    hello: 'Hola! Soc en Gu-Ben, de l’Agència.',
    ask: 'Seré el teu company de missió mentre estudies. Com et dius, agent?',
    nice: (n) => `Encantat, agent ${n}!`,
    after: 'Som-hi, que tenim missions pendents.',
  },
  treat: (m) => (m.species === 'robot' ? 'el cargol' : 'el cafè'),
  groupTreat: 'la insígnia',
  groupTreatA: 'una insígnia',
  crew: 'els personatges',
  token: { one: 'bateria', many: 'bateries', parts: 'cel·la a cel·la, de baix a dalt' },
  demoTopics: [
    { n: '1', t: 'Fonaments de ciberseguretat', subs: ['1.1 Amenaces i vulnerabilitats', '1.2 El triangle CIA'] },
    { n: '2', t: 'Contrasenyes i autenticació', subs: ['2.1 Contrasenyes segures', '2.2 Doble factor'] },
  ],
  tutorial: {
    hola: {
      title: 'Hola, soc en Gu-Ben!',
      steps: {
        0: { say: 'Hola, agent {nom}! Soc en Gu-Ben. Ningú no sap què hi ha sota aquest barret, però t’acompanyaré en la teva primera missió: aprendre a fer servir l’app.' },
        1: { say: 'Aquí estudies per assignatures: a dalt de tot pots canviar d’assignatura o afegir-ne una. Cada una té temes, i cada tema té subtemes, com els expedients d’una investigació.' },
      },
    },
    mascotes: {
      title: 'Personatges i premis',
      summary: 'Un personatge per a cada dia i la ratxa',
      steps: {
        0: { say: 'Et presento el barri digital: traficants de dades, pescadors de contrasenyes… i en Poli, que els vigila. Cada dia de la setmana t’acompanya un d’ells.' },
        1: { say: 'Toca el personatge d’avui per conèixer-lo.', task: 'Toca el personatge d’avui' },
        3: { say: 'I en acabar el repàs, es mereix un premi: un cargol per als robots i un cafè per als humans. Arrossega’l fins a la seva cara.', task: 'Dona-li el premi' },
        4: { say: 'Missió complerta! Cada dia que facis el repàs, tindrà el seu premi.' },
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
        3: { say: 'Si ja l’has fet, no t’avisa. Un detall: l’avís de l’app depèn del navegador i pot arribar més tard. El del calendari és el que sona puntual.' },
      },
    },
  },
  course: { one: 'assignatura', many: 'assignatures', the: 'l’assignatura', a: 'una assignatura', none: 'cap assignatura', add: 'Afegir assignatura', added: 'Assignatura afegida', newOne: 'Assignatura nova', which: 'A quina assignatura l’afegeixo?' },
  alwaysShowCourses: true,
  welcome: 'Soc en Gu-Ben. En pocs minuts sabràs fer-ho tot.',
}
