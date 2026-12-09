import type { Skin } from './types'

/** «Codi Secret»: agents secrets (robots i persones) i en Gu-Ben, un robot agent, de guia. */
export const codiSecret: Skin = {
  id: 'codi-secret',
  appName: 'Codi Secret',
  dbName: 'codi-secret',
  storagePrefix: 'codi-secret',
  themeColors: { light: '#3446c9', dark: '#141829' },
  mascots: [
    { id: 'bit', name: 'Bit', species: 'robot', day: 'Dilluns', short: 'Dl', description: 'Robot quadrat amb barret i ulleres fosques' },
    { id: 'xifra', name: 'Xifra', species: 'agent', female: true, day: 'Dimarts', short: 'Dt', description: 'Agent amb gavardina, barret i ulleres de sol' },
    { id: 'ping', name: 'Ping', species: 'robot', day: 'Dimecres', short: 'Dc', description: 'Robot rodó amb antena i bufanda' },
    { id: 'tinta', name: 'Tinta', species: 'agent', female: true, day: 'Dijous', short: 'Dj', description: 'Agent que espia darrere d’un diari amb dos forats' },
    { id: 'lupa', name: 'Lupa', species: 'agent', day: 'Divendres', short: 'Dv', description: 'Agent amb bigoti, barret i lupa' },
    { id: 'pixel', name: 'Píxel', species: 'robot', day: 'Dissabte', short: 'Ds', description: 'Robot amb gavardina i ull de càmera' },
    { id: 'clau', name: 'Clau', species: 'agent', female: true, day: 'Diumenge', short: 'Dg', description: 'Agent amb boina i una clau penjada' },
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
  crew: 'els agents',
  token: { one: 'bateria', many: 'bateries', parts: 'cel·la a cel·la, de baix a dalt' },
  demoTopics: [
    { n: '1', t: 'Fonaments de ciberseguretat', subs: ['1.1 Amenaces i vulnerabilitats', '1.2 El triangle CIA'] },
    { n: '2', t: 'Contrasenyes i autenticació', subs: ['2.1 Contrasenyes segures', '2.2 Doble factor'] },
  ],
  tutorial: {
    hola: {
      title: 'Hola, soc en Gu-Ben!',
      steps: {
        0: { say: 'Hola, agent {nom}! Soc en Gu-Ben, robot de l’Agència. T’acompanyaré en la teva primera missió: aprendre a fer servir l’app.' },
        1: { say: 'Aquí estudies per cursos. Cada curs té temes, i cada tema té subtemes. Com els expedients d’una investigació.' },
      },
    },
    mascotes: {
      title: 'Agents i premis',
      summary: 'Un agent per a cada dia i la ratxa',
      steps: {
        0: { say: 'Et presento la meva brigada! Cada dia de la setmana t’acompanya un agent diferent.' },
        1: { say: 'Toca l’agent d’avui per conèixer-lo.', task: 'Toca l’agent d’avui' },
        3: { say: 'I en acabar el repàs, l’agent es mereix un premi: un cargol per als robots i un cafè per als humans. Arrossega’l fins a la seva cara.', task: 'Dona el premi a l’agent' },
        4: { say: 'Missió complerta! Cada dia que facis el repàs, tindrà el seu premi.' },
      },
    },
    trivial: {
      title: 'El Trivial de la bateria',
      summary: 'Carrega la bateria subtema a subtema',
      steps: {
        0: { say: 'El Trivial és el meu joc preferit: és com recarregar-me. Cada cel·la de la bateria és un subtema, de baix a dalt.' },
        2: { say: 'Si el tema té més de cinc subtemes, surt una altra bateria. Carrega tota la primera!', task: 'Carrega tota la primera bateria' },
      },
    },
    avisos: {
      steps: {
        1: { say: 'A l’hora triada, l’agent del dia t’avisa content. Mira-ho.' },
        3: { say: 'Si ja l’has fet, no t’avisa. Un detall: l’avís de l’app depèn del navegador i pot arribar més tard. El del calendari és el que sona puntual.' },
      },
    },
  },
  welcome: 'Soc en Gu-Ben. En pocs minuts sabràs fer-ho tot.',
}
