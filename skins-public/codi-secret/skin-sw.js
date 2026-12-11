// Configuració del service worker per a l'aspecte «Codi Secret».
// Còpia de les mascotes de src/skins/codiSecret.ts: si canvien, cal canviar-les aquí també.
self.SKIN_SW = {
  cachePrefix: 'codi-secret',
  dbName: 'codi-secret',
  ignore: [],
  mascots: [
    { id: 'poli', name: 'Poli', cop: true },
    { id: 'pen', name: 'Pen' },
    { id: 'canya', name: 'Canya', female: true },
    { id: 'root', name: 'Root' },
    { id: 'troia', name: 'Troià' },
    { id: 'zero', name: 'Zero' },
    { id: 'bug', name: 'Bug' },
  ],
  // Mateixos textos que `voice` a src/skins/codiSecret.ts.
  texts: {
    now: (m) =>
      m.cop
        ? `${m.female ? 'La' : 'En'} ${m.name} et necessita de patrulla: 10 preguntes i llestos.`
        : `${m.female ? 'La' : 'En'} ${m.name} ronda pel barri: 10 preguntes i ${m.female ? 'la' : 'el'} captures.`,
    late: (m) =>
      m.cop
        ? `${m.female ? 'La' : 'En'} ${m.name} espera reforços… Només són 10 preguntes. Som-hi?`
        : `${m.female ? 'La' : 'En'} ${m.name} se t’escapa… Només són 10 preguntes. Som-hi?`,
  },
}
