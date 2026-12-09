// Configuració del service worker per a l'aspecte «Codi Secret».
// Còpia de les mascotes de src/skins/codiSecret.ts: si canvien, cal canviar-les aquí també.
self.SKIN_SW = {
  cachePrefix: 'codi-secret',
  dbName: 'codi-secret',
  ignore: [],
  mascots: [
    { id: 'poli', name: 'Poli' },
    { id: 'pen', name: 'Pen' },
    { id: 'canya', name: 'Canya', female: true },
    { id: 'root', name: 'Root' },
    { id: 'troia', name: 'Troià' },
    { id: 'cookie', name: 'Cookie', female: true },
    { id: 'bot', name: 'Bot' },
  ],
}
