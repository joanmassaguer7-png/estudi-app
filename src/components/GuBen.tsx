import type { GuadaMood } from './Guada'

// En Gu-Ben: l'agent misteriós de l'aspecte «Codi Secret» i guia del tutorial.
// Personatge original: barret calat, gavardina amb el coll pujat fins al nas i, a l'ombra
// entre tots dos, només dos ulls que brillen. No se sap si és una persona o un robot.
// Fa servir les mateixes classes que la Guada (.guada, .m-open, .guada-eyes, .guada-wave)
// perquè les animacions de parlar, parpellejar i saludar siguin les mateixes.

export function GuBen({ mood = 'explica', talking = false, size = 120 }: { mood?: GuadaMood; talking?: boolean; size?: number }) {
  const coat = '#c9a26b'
  const coatDark = '#a9844f'
  const coatDeep = '#8f6d3d'
  const hat = '#26304f'
  const shadow = '#151a2e'
  const glow = '#ffd84d'
  return (
    <svg
      className={`guada guben mood-${mood} ${talking ? 'talking' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="En Gu-Ben"
    >
      {/* Cos amb la gavardina cordada */}
      <path d="M16 120c2-26 18-40 44-40s42 14 44 40z" fill={coat} />
      <path d="M60 84v36" stroke={coatDark} strokeWidth="2.5" />
      <circle cx="66" cy="96" r="2.4" fill={coatDeep} />
      <circle cx="66" cy="108" r="2.4" fill={coatDeep} />
      <path d="M24 112h72" stroke={coatDark} strokeWidth="5" />
      <rect x="56" y="108.5" width="9" height="7" rx="1.5" fill="none" stroke="#e2c27a" strokeWidth="2" />

      {/* Cara a l'ombra: només s'hi veuen els ulls */}
      <ellipse cx="60" cy="50" rx="24" ry="20" fill={shadow} />
      {mood === 'content' ? (
        <path d="M44 50q6-7 12 0M64 50q6-7 12 0" fill="none" stroke={glow} strokeWidth="3.6" strokeLinecap="round" />
      ) : (
        <g className="guada-eyes">
          <ellipse cx="50" cy={mood === 'pensa' ? 47 : 49} rx="4.4" ry={mood === 'sorpresa' ? 5.6 : 3.4} fill={glow} />
          <ellipse cx="70" cy={mood === 'pensa' ? 47 : 49} rx="4.4" ry={mood === 'sorpresa' ? 5.6 : 3.4} fill={glow} />
          <ellipse cx="50" cy="49" rx="7" ry="5.5" fill={glow} opacity="0.18" />
          <ellipse cx="70" cy="49" rx="7" ry="5.5" fill={glow} opacity="0.18" />
        </g>
      )}
      {mood === 'pensa' && <path d="M64 41q6-3 11 0" fill="none" stroke={glow} strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />}

      {/* Coll de la gavardina pujat fins al nas */}
      <path d="M20 96c-2-20 6-36 18-42l22 14v20z" fill={coat} />
      <path d="M100 96c2-20-6-36-18-42L60 68v20z" fill={coat} />
      <path d="M38 54l22 14 22-14" fill="none" stroke={coatDeep} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M30 66c6 6 14 10 22 12M90 66c-6 6-14 10-22 12" fill="none" stroke={coatDark} strokeWidth="2" strokeLinecap="round" />
      {/* Quan parla, una escletxa de llum entre les solapes */}
      <g className="guada-mouth">
        <path className="m-closed" d="M58 70h4" stroke={coatDeep} strokeWidth="1" opacity="0" />
        <path className="m-open" d="M55 69q5 4 10 0" fill="none" stroke={glow} strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Barret calat */}
      <ellipse cx="60" cy="36" rx="42" ry="8" fill={hat} />
      <path d="M34 36q2-24 26-25q24 1 26 25z" fill={hat} />
      <path d="M34.6 29h50.8v6H34.6z" fill="#f2b705" />
      <path d="M54 13q6 5 12 0" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22 37q38 9 76 0" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="2" />

      {/* Mà amb guant que saluda */}
      {mood === 'hola' && (
        <g className="guada-wave">
          <path d="M96 118l8-32" stroke={coat} strokeWidth="11" strokeLinecap="round" />
          <circle cx="105" cy="82" r="6.5" fill="#2b2f3a" />
          <path d="M102 77v-4M106 76v-5M109 78l2-3" stroke="#2b2f3a" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {/* Explica: un dit enlaire */}
      {mood === 'explica' && (
        <g>
          <path d="M98 118l4-22" stroke={coat} strokeWidth="10" strokeLinecap="round" />
          <circle cx="102" cy="93" r="5.5" fill="#2b2f3a" />
          <path d="M103 89v-8" stroke="#2b2f3a" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  )
}
