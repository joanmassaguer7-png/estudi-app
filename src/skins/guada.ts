import type { Mascot, Skin } from './types'

const withArticle = (m: Mascot) => (m.female ? 'la ' : 'en ') + m.name
const WithArticle = (m: Mascot) => (m.female ? 'La ' : 'En ') + m.name
const adj = (m: Mascot, w: 'content' | 'trist') => (m.female ? (w === 'content' ? 'contenta' : 'trista') : w)

/** L'aspecte original: la Guada Vet i les mascotes de casa. */
export const guada: Skin = {
  id: 'guada',
  appName: 'Estudi',
  dbName: 'estudi-app',
  storagePrefix: 'estudi-app',
  themeColors: { light: '#1f6b5c', dark: '#16201c' },
  mascots: [
    { id: 'cheto', name: 'Cheto', species: 'gat', day: 'Dilluns', short: 'Dl', description: 'Gat taronja atigrat' },
    { id: 'kira', name: 'Kira', species: 'gos', female: true, day: 'Dimarts', short: 'Dt', description: 'American staffordshire marró clar' },
    { id: 'lambo', name: 'Lambo', species: 'gat', day: 'Dimecres', short: 'Dc', description: 'Gat negre d’ulls grocs' },
    { id: 'duke', name: 'Duke', species: 'gos', day: 'Dijous', short: 'Dj', description: 'American staffordshire atigrat' },
    { id: 'olaf', name: 'Olaf', species: 'gat', day: 'Divendres', short: 'Dv', description: 'Gat siamès d’ulls blaus' },
    { id: 'ais', name: 'Ais', species: 'gos', female: true, day: 'Dissabte', short: 'Ds', description: 'Gossa blanca' },
    { id: 'teo', name: 'Teo', species: 'gat', day: 'Diumenge', short: 'Dg', description: 'Gat siamès blanc' },
  ],
  guide: { withArticle: 'la Guada Vet', WithArticle: 'La Guada Vet', name: 'Guada', of: 'de la Guada Vet' },
  nameSetup: {
    hello: 'Hola! Soc la Guada Vet.',
    ask: 'T’acompanyaré mentre estudies. Com et dius?',
    nice: (n) => `Encantada, ${n}!`,
    after: 'Som-hi, que tenim molta feina a la clínica.',
  },
  treat: () => 'la galeta',
  groupTreat: 'la galeta',
  groupTreatA: 'una galeta',
  crew: 'les mascotes',
  token: { one: 'petjada', many: 'petjades', parts: 'el coixinet, i després els dits' },
  demoCourse: 'Auxiliar de veterinària',
  demoTopics: [
    { n: '1', t: 'La clínica veterinària', short: 'La clínica', subs: ['1.1 La clínica i les seves àrees', '1.2 El recorregut del pacient'] },
    { n: '2', t: 'Recepció i atenció al client', short: 'Recepció', subs: ['2.1 Imatge i comunicació', '2.2 Fitxa clínica i cites'] },
    { n: '3', t: 'Laboratori', short: 'Laboratori', subs: [] },
    { n: '4', t: 'Quiròfan', short: 'Quiròfan', subs: [] },
  ],
  voice: {
    today: (m) => `Avui t’acompanya ${withArticle(m)}.`,
    now: (m) => `${WithArticle(m)} et fa companyia: 10 preguntes i llestos.`,
    late: (m) => `${WithArticle(m)} està ${adj(m, 'trist')}… Només són 10 preguntes. Som-hi?`,
    lateTitle: (m) => `${WithArticle(m)} està ${adj(m, 'trist')}`,
    lateHome: (m) => `${WithArticle(m)} està ${adj(m, 'trist')}: encara no l’has fet.`,
  },
  tutorial: {},
  course: { one: 'curs', many: 'cursos', the: 'el curs', a: 'un curs', none: 'cap curs', add: 'Afegir curs', added: 'Curs afegit', newOne: 'Curs nou', which: 'A quin curs l’afegeixo?' },
  alwaysShowCourses: false,
  welcome: 'Soc la Guada Vet. En pocs minuts sabràs fer-ho tot.',
}
