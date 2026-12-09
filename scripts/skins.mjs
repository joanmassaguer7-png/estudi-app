// Després de `vite build`: crea una carpeta per a cada aspecte addicional (dist/<aspecte>/).
// Cada carpeta té el seu index.html (que diu a l'app quin aspecte és), el seu manifest, les seves icones,
// els seus dibuixos i el seu service worker. El codi (dist/assets) és el mateix per a tots.
// Així cada persona instal·la l'app des de la seva adreça i ja hi surt amb el seu nom i la seva icona.
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const SKINS_DIR = 'skins-public'
// Nom de l'app i color de la barra de cada aspecte (els mateixos que a src/skins/*.ts).
const META = {
  'codi-secret': { title: 'Codi Secret', theme: '#3446c9' },
}

const base = readFileSync(join(DIST, 'index.html'), 'utf8')

for (const id of readdirSync(SKINS_DIR)) {
  const meta = META[id]
  if (!meta) throw new Error(`Falta la configuració de l'aspecte «${id}» a scripts/skins.mjs`)
  const out = join(DIST, id)
  cpSync(join(SKINS_DIR, id), out, { recursive: true })
  // El service worker és el mateix; llegeix la configuració de l'aspecte del seu skin-sw.js.
  cpSync(join(DIST, 'sw.js'), join(out, 'sw.js'))
  if (!existsSync(join(out, 'skin-sw.js'))) throw new Error(`Falta skin-sw.js a ${SKINS_DIR}/${id}`)

  let html = base
    .replaceAll('./assets/', '../assets/')
    .replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${meta.theme}$2`)
    .replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(")/, `$1${meta.title}$2`)
  // L'aspecte s'ha de saber abans que carregui l'app.
  html = html.replace('<script type="module"', `<script>window.__SKIN__ = ${JSON.stringify(id)}</script>\n    <script type="module"`)
  if (!html.includes('window.__SKIN__') || html.includes('"./assets/')) throw new Error(`No s'ha pogut preparar l'index.html de ${id}`)
  writeFileSync(join(out, 'index.html'), html)
  console.log(`Aspecte «${id}» preparat a ${out}/`)
}
