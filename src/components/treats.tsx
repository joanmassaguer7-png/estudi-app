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
