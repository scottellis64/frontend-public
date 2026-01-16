import { CagedPattern, ERelativePattern } from './fretboard-types'
import {
  ArpeggioType,
  DisplayType,
  Note,
  ScaleType
} from './music-theory-types'

export interface FretboardInstance {
  id: string
  rootNote: Note
  displayType: DisplayType
  scaleType: ScaleType
  arpeggioType: ArpeggioType
  useNashville: boolean
  showTriads: boolean
  isArpeggio: boolean
  cagedPattern: CagedPattern
  eRelativePattern: ERelativePattern
  frets: number
  fretWidth: number
}

export interface GuitarState {
  instances: Record<string, FretboardInstance>
  isDarkMode: boolean
}
