// Service worker de l'app (el mateix per a tots els aspectes).
//  1. Guarda els fitxers de l'app perquè funcioni sense connexió.
//  2. Avís de reforç del Repàs diari (sincronització periòdica de Chrome).
//  3. En tocar un avís, obre l'app directament al Repàs diari.
// Les dades d'estudi són a IndexedDB; aquí només es llegeixen per decidir l'avís.
// La configuració de cada aspecte (memòria cau, base de dades i mascotes) és a skin-sw.js,
// al costat d'aquest fitxer: a l'arrel per a l'aspecte original i a cada carpeta d'aspecte.

importScripts('./skin-sw.js')
const SKIN = self.SKIN_SW
const VERSION = 'v22'

// Com parla del personatge del dia; cada aspecte ho pot canviar a skin-sw.js (`texts`).
const art = (m) => `${m.female ? 'La' : 'En'} ${m.name}`
const voice = Object.assign(
  {
    now: (m) => `${art(m)} et fa companyia: 10 preguntes i llestos.`,
    late: (m) => `${art(m)} està ${m.female ? 'trista' : 'trist'}… Només són 10 preguntes. Som-hi?`,
  },
  self.SKIN_SW && self.SKIN_SW.texts,
)
const CACHE = `${SKIN.cachePrefix}-${VERSION}`
const LATE_AFTER_MIN = 120
const MASCOTS = SKIN.mascots
// Carpetes d'altres aspectes que pengen d'aquesta: no s'hi intervé (tenen el seu service worker).
const IGNORE = (SKIN.ignore || []).map((p) => new URL(p, self.registration.scope).pathname)

// ---------- Memòria cau ----------

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg', './skin-sw.js', './avisos/badge.png']),
      ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // Només s'esborren les memòries cau antigues d'aquest aspecte: les altres són d'un altre aspecte.
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(`${SKIN.cachePrefix}-v`) && k !== CACHE).map((k) => caches.delete(k)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  if (IGNORE.some((p) => url.pathname.startsWith(p))) return
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((cache) => cache.put(req, copy))
        }
        return res
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: req.mode === 'navigate' })
        if (cached) return cached
        if (req.mode === 'navigate') return caches.match('./index.html')
        return Response.error()
      }),
  )
})

// ---------- Lectura de la base de dades ----------

function openDb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(SKIN.dbName)
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })
}

function request(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function dayKey(date) {
  const p = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}

// ---------- Avís de reforç ----------

async function maybeRemind() {
  const db = await openDb()
  if (!db.objectStoreNames.contains('settings')) return db.close()
  const stores = ['settings', 'sessions', 'courses', 'questions'].filter((n) => db.objectStoreNames.contains(n))
  const tx = db.transaction(stores, 'readonly')
  const reminder = (await request(tx.objectStore('settings').get('recordatori')))?.value
  const sent = (await request(tx.objectStore('settings').get('avis-enviat')))?.value
  const name = ((await request(tx.objectStore('settings').get('perfil')))?.value?.name || '').trim()
  const sessions = await request(tx.objectStore('sessions').getAll())
  if (!reminder || !reminder.enabled) return db.close()

  const now = new Date()
  const today = dayKey(now)
  // Cursos (assignatures) amb preguntes: cada un té el seu Repàs diari. Un sol avís mentre en quedi algun.
  const courses = stores.includes('courses') ? await request(tx.objectStore('courses').getAll()) : []
  const withQuestions = []
  for (const c of courses) {
    const n = await request(tx.objectStore('questions').index('courseId').count(IDBKeyRange.only(c.id)))
    if (n > 0) withQuestions.push(c)
  }
  const doneIds = new Set(sessions.filter((s) => s.mode === 'repas-diari' && dayKey(new Date(s.finishedAt)) === today).map((s) => s.courseId))
  const pendingCourses = withQuestions.filter((c) => !doneIds.has(c.id))
  // El Repàs diari de la pestanya General ja inclou totes les assignatures.
  if (withQuestions.length === 0 || pendingCourses.length === 0 || doneIds.has('*')) return db.close()
  // Si n'hi ha més d'un, l'avís diu quins falten.
  const which = withQuestions.length > 1 ? ` Et falta: ${pendingCourses.map((c) => c.title).join(', ').replace(/, ([^,]*)$/, ' i $1')}.` : ''

  const [h, m] = reminder.time.split(':').map(Number)
  const minutes = now.getHours() * 60 + now.getMinutes()
  if (minutes < h * 60 + m) return db.close() // encara no és l'hora
  const mood = minutes < h * 60 + m + LATE_AFTER_MIN ? 'content' : 'trist'

  // Com a molt un avís content i un de trist cada dia.
  const already = sent && sent.date === today ? sent.moods : []
  if (already.includes(mood) || (mood === 'content' && already.includes('trist'))) return db.close()

  const mascot = MASCOTS[(now.getDay() + 6) % 7]
  const text =
    mood === 'content'
      ? { title: name ? `${name}, hora del Repàs diari!` : 'Hora del Repàs diari!', body: `${voice.now(mascot)}${which}` }
      : { title: name ? `${name}, encara no has fet el repàs d’avui` : 'Encara no has fet el repàs d’avui', body: `${voice.late(mascot)}${which}` }

  await self.registration.showNotification(text.title, {
    body: text.body,
    icon: `./avisos/${mascot.id}-${mood}.png`,
    badge: './avisos/badge.png',
    tag: 'repas-diari',
    renotify: true,
    data: { url: './?obre=repas-diari' },
  })

  const wtx = db.transaction('settings', 'readwrite')
  wtx.objectStore('settings').put({ key: 'avis-enviat', value: { date: today, moods: [...already, mood] } })
  wtx.oncomplete = () => db.close()
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'repas-diari') event.waitUntil(maybeRemind().catch(() => {}))
})

// ---------- Tocar un avís ----------

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || './?obre=repas-diari', self.registration.scope).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const open = wins.find((w) => w.url.startsWith(self.registration.scope))
      if (open) {
        open.postMessage({ type: 'obre', valor: 'repas-diari' })
        return open.focus()
      }
      return self.clients.openWindow(target)
    }),
  )
})
