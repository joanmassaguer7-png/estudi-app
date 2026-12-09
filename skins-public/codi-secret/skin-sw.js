// Configuració del service worker per a l'aspecte «Codi Secret».
// Còpia de les mascotes de src/skins/codiSecret.ts: si canvien, cal canviar-les aquí també.
self.SKIN_SW = {
  cachePrefix: 'codi-secret',
  dbName: 'codi-secret',
  ignore: [],
  mascots: [
    { id: 'bit', name: 'Bit' },
    { id: 'xifra', name: 'Xifra', female: true },
    { id: 'ping', name: 'Ping' },
    { id: 'tinta', name: 'Tinta', female: true },
    { id: 'lupa', name: 'Lupa' },
    { id: 'pixel', name: 'Píxel' },
    { id: 'clau', name: 'Clau', female: true },
  ],
}
