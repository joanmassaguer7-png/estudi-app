import { SKIN } from '../skins'
import { GuBen } from './GuBen'
import { Guada, type GuadaMood } from './Guada'

export type GuideMood = GuadaMood

/** La guia del tutorial de l'aspecte actiu: la Guada Vet o en Gu-Ben. */
export function Guide(props: { mood?: GuideMood; talking?: boolean; size?: number }) {
  return SKIN.id === 'codi-secret' ? <GuBen {...props} /> : <Guada {...props} />
}
