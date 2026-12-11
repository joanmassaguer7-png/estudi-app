// Premis de l'aspecte «Codi Secret»: un cargol per als robots, un cafè per als agents
// i una insígnia de l'Agència per a la felicitació d'examen.
// Mateix requadre que les galetes (240×90 i 120×110) perquè encaixin amb el mateix botó.

export function ScrewTreat() {
  return (
    <svg className="biscuit" viewBox="0 0 240 90" aria-hidden="true">
      <path d="M78 22h40v46H78z" fill="#9fb3c8" stroke="#6f839b" strokeWidth="4" strokeLinejoin="round" rx="6" />
      <path d="M84 45h28M98 30v30" stroke="#6f839b" strokeWidth="5" strokeLinecap="round" />
      <path d="M118 34h78l10 11-10 11h-78z" fill="#c4d1df" stroke="#6f839b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M134 34l-6 22M152 34l-6 22M170 34l-6 22M188 34l-6 22" stroke="#8ea3ba" strokeWidth="4" strokeLinecap="round" />
      <path d="M86 26h8" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function CoffeeTreat() {
  return (
    <svg className="biscuit" viewBox="0 0 240 90" aria-hidden="true">
      <path d="M108 20q-6-8 0-14M122 20q-6-8 0-14M136 20q-6-8 0-14" fill="none" stroke="#b8a48c" strokeWidth="4" strokeLinecap="round" />
      <path d="M148 40h8a14 14 0 0 1 0 28h-10" fill="none" stroke="#7a4a2a" strokeWidth="7" strokeLinecap="round" />
      <path d="M94 28h60l-6 46a8 8 0 0 1-8 7h-32a8 8 0 0 1-8-7z" fill="#f3efe6" stroke="#7a4a2a" strokeWidth="4" strokeLinejoin="round" />
      <path d="M97 40h54" stroke="#3446c9" strokeWidth="7" />
      <ellipse cx="124" cy="29" rx="28" ry="5" fill="#6b3f22" />
    </svg>
  )
}

export function BadgeTreat() {
  return (
    <svg className="biscuit paw-biscuit" viewBox="0 0 120 110" aria-hidden="true">
      <path d="M44 4h12l-4 28h-8zM64 4h12l-4 28h-8z" fill="#e5484d" />
      <path d="M60 24l9 17 19 3-14 13 4 19-18-9-18 9 4-19-14-13 19-3z" fill="#f2b705" stroke="#c48f00" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="60" cy="52" r="8" fill="#3446c9" />
      <path d="M60 50v6" stroke="#f2b705" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="49" r="2.5" fill="#f2b705" />
    </svg>
  )
}

/** Manilles obertes: el «premi» de Codi Secret en acabar el Repàs diari. */
export function Handcuffs() {
  return (
    <svg className="biscuit" viewBox="0 0 240 90" aria-hidden="true">
      <g fill="none" strokeLinecap="round">
        <path d="M112 45h16" stroke="#7d8798" strokeWidth="5" strokeDasharray="5 3" />
        <path d="M108 30a24 24 0 1 0 2 28" stroke="#c4ccd8" strokeWidth="9" />
        <path d="M132 30a24 24 0 1 1-2 28" stroke="#c4ccd8" strokeWidth="9" />
        <path d="M108 30a24 24 0 1 0 2 28M132 30a24 24 0 1 1-2 28" stroke="#6f7a8c" strokeWidth="2" transform="translate(0 2)" opacity=".5" />
        <path d="M74 36a18 18 0 0 1 10-12M166 36a18 18 0 0 0-10-12" stroke="#fff" strokeOpacity=".8" strokeWidth="3" />
      </g>
      <rect x="99" y="38" width="10" height="14" rx="3" fill="#6f7a8c" />
      <rect x="131" y="38" width="10" height="14" rx="3" fill="#6f7a8c" />
    </svg>
  )
}

/**
 * Les mans del personatge, amb els canells junts. Si `closed`, les manilles ja hi són posades.
 * Els delinqüents porten guants negres; en Poli, mans de robot.
 */
export function Wrists({ cop, closed }: { cop: boolean; closed: boolean }) {
  const sleeve = cop ? '#8090a5' : '#23252e'
  const hand = cop ? '#9aa8ba' : '#111217'
  return (
    <svg className="wrists" viewBox="0 0 160 84" aria-hidden="true">
      <path d="M18 84l34-42 18 9-26 33z" fill={sleeve} />
      <path d="M142 84l-34-42-18 9 26 33z" fill={sleeve} />
      {/* punys tancats, amb el polze cap amunt */}
      <rect x="45" y="16" width="26" height="24" rx="9" fill={hand} />
      <rect x="89" y="16" width="26" height="24" rx="9" fill={hand} />
      <rect x="62" y="10" width="9" height="16" rx="4.5" fill={hand} />
      <rect x="89" y="10" width="9" height="16" rx="4.5" fill={hand} />
      <path d="M50 24h12M50 31h12M98 24h12M98 31h12" stroke="#fff" strokeOpacity=".16" strokeWidth="2.5" strokeLinecap="round" />
      {closed && (
        <g className="wrists-cuffs" fill="none" strokeLinecap="round">
          <path d="M71 46h18" stroke="#7d8798" strokeWidth="4" strokeDasharray="4 3" />
          <ellipse cx="58" cy="45" rx="14" ry="5.5" transform="rotate(-30 58 45)" stroke="#c4ccd8" strokeWidth="6" />
          <ellipse cx="102" cy="45" rx="14" ry="5.5" transform="rotate(30 102 45)" stroke="#c4ccd8" strokeWidth="6" />
        </g>
      )}
    </svg>
  )
}

/** Estrella de xèrif (en Poli, els dilluns): sis puntes amb boletes, daurada. */
export function SheriffStar() {
  const pts = Array.from({ length: 12 }, (_, i) => {
    const r = i % 2 ? 17 : 38
    const a = (Math.PI / 6) * i - Math.PI / 2
    return `${(60 + r * Math.cos(a)).toFixed(1)},${(45 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return (
    <svg className="biscuit sheriff-star" viewBox="0 0 120 90" aria-hidden="true">
      <polygon points={pts} fill="#e8b923" stroke="#9a6d06" strokeWidth="3" strokeLinejoin="round" />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 2
        return <circle key={i} cx={60 + 40 * Math.cos(a)} cy={45 + 40 * Math.sin(a)} r="5" fill="#f5d15c" stroke="#9a6d06" strokeWidth="2.5" />
      })}
      <circle cx="60" cy="45" r="11" fill="#f5d15c" stroke="#9a6d06" strokeWidth="2.5" />
      <path d="M44 30l8-6" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
