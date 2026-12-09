import type { GuadaMood } from './Guada'

// En Gu-Ben: robot agent secret i guia del tutorial de l'aspecte «Codi Secret».
// Personatge original: cap de robot amb pantalla, barret, gavardina i insígnia de l'Agència.
// Fa servir les mateixes classes que la Guada (.guada, .m-open, .guada-eyes, .guada-wave)
// perquè les animacions de parlar, parpellejar i saludar siguin les mateixes.

export function GuBen({ mood = 'explica', talking = false, size = 120 }: { mood?: GuadaMood; talking?: boolean; size?: number }) {
  const metal = '#cdd7e4'
  const metalDark = '#8fa0b6'
  const screen = '#1d2440'
  const led = '#5ee6ff'
  const coat = '#c9a26b'
  const coatDark = '#a9844f'
  const hat = '#26304f'
  return (
    <svg
      className={`guada guben mood-${mood} ${talking ? 'talking' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="En Gu-Ben"
    >
      {/* Gavardina amb les solapes i la insígnia */}
      <path d="M20 120c2-20 16-30 40-30s38 10 40 30z" fill={coat} />
      <path d="M44 91l16 22 16-22-6-2-10 13-10-13z" fill={coatDark} />
      <path d="M52 92l8 11 8-11z" fill={metal} />
      <path d="M86 104l6-2 6 2v5c0 4-3 6-6 7-3-1-6-3-6-7z" fill="#f2b705" />
      <circle cx="92" cy="107" r="1.6" fill={screen} />
      <path d="M33 110v10M87 116v4" stroke={coatDark} strokeWidth="2.5" strokeLinecap="round" />

      {/* Coll i cap */}
      <rect x="53" y="78" width="14" height="12" rx="3" fill={metalDark} />
      <rect x="22" y="44" width="9" height="18" rx="4" fill={metalDark} />
      <rect x="89" y="44" width="9" height="18" rx="4" fill={metalDark} />
      <rect x="29" y="28" width="62" height="54" rx="20" fill={metal} />
      <path d="M29 62h62v0a20 20 0 0 1-20 20H49a20 20 0 0 1-20-20z" fill="#bcc8d7" />

      {/* Pantalla de la cara */}
      <rect x="37" y="38" width="46" height="32" rx="12" fill={screen} />
      {/* Celles LED */}
      <g stroke={led} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9">
        {mood === 'pensa' ? (
          <path d="M44 44q5-3 10 0M66 42q5-2 10 1" />
        ) : mood === 'sorpresa' ? (
          <path d="M44 42q5-3 10 0M66 42q5-3 10 0" />
        ) : null}
      </g>
      {/* Ulls */}
      {mood === 'content' ? (
        <path d="M44 54q5-7 10 0M66 54q5-7 10 0" fill="none" stroke={led} strokeWidth="3.4" strokeLinecap="round" />
      ) : (
        <g className="guada-eyes">
          <ellipse cx="49" cy="52" rx="3.6" ry={mood === 'sorpresa' ? 5.6 : 4.4} fill={led} />
          <ellipse cx="71" cy="52" rx="3.6" ry={mood === 'sorpresa' ? 5.6 : 4.4} fill={led} />
          <circle cx={mood === 'pensa' ? 48 : 50.4} cy={mood === 'pensa' ? 49.5 : 50.5} r="1.3" fill="#fff" />
          <circle cx={mood === 'pensa' ? 70 : 72.4} cy={mood === 'pensa' ? 49.5 : 50.5} r="1.3" fill="#fff" />
        </g>
      )}
      <rect x="40" y="59" width="6" height="3" rx="1.5" fill="#ff8fb1" opacity="0.75" />
      <rect x="74" y="59" width="6" height="3" rx="1.5" fill="#ff8fb1" opacity="0.75" />
      {/* Boca: tancada o oberta (quan parla) */}
      <g className="guada-mouth">
        {mood === 'pensa' ? (
          <path className="m-closed" d="M55 64q5 1 10-1" fill="none" stroke={led} strokeWidth="2.4" strokeLinecap="round" />
        ) : mood === 'sorpresa' ? (
          <ellipse className="m-closed" cx="60" cy="64" rx="3" ry="3.6" fill={led} />
        ) : (
          <path className="m-closed" d="M53 62q7 6 14 0" fill="none" stroke={led} strokeWidth="2.6" strokeLinecap="round" />
        )}
        <path className="m-open" d="M53 61q7 9 14 0z" fill={led} />
      </g>

      {/* Barret amb antena */}
      <path d="M60 14V6" stroke={metalDark} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="60" cy="5" r="3.4" fill="#f2b705" />
      <ellipse cx="60" cy="30" rx="38" ry="6.5" fill={hat} />
      <path d="M38 30q2-17 22-18q20 1 22 18z" fill={hat} />
      <path d="M38.6 25h42.8v4.6H38.6z" fill="#f2b705" />
      <path d="M55 14q5 4 10 0" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="2.4" strokeLinecap="round" />

      {/* Braç que saluda */}
      {mood === 'hola' && (
        <g className="guada-wave">
          <path d="M94 118l8-30" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="103" cy="84" r="6.5" fill={metalDark} />
          <path d="M100 79v-4M104 78v-5M107 80l2-3" stroke={metalDark} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {/* Pensa: mà a la barbeta */}
      {mood === 'pensa' && <circle cx="74" cy="84" r="6" fill={metalDark} />}
    </svg>
  )
}
