// Configuració del service worker per a l'aspecte original (la Guada Vet).
// Còpia de les mascotes de src/skins/guada.ts: si canvien, cal canviar-les aquí també.
self.SKIN_SW = {
  cachePrefix: 'estudi-app',
  dbName: 'estudi-app',
  // Carpetes d'altres aspectes dins d'aquesta app.
  ignore: ['codi-secret/'],
  mascots: [
    { id: 'cheto', name: 'Cheto' },
    { id: 'kira', name: 'Kira', female: true },
    { id: 'lambo', name: 'Lambo' },
    { id: 'duke', name: 'Duke' },
    { id: 'olaf', name: 'Olaf' },
    { id: 'ais', name: 'Ais', female: true },
    { id: 'teo', name: 'Teo' },
  ],
}
