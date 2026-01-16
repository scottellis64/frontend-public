import { ChordData } from './ChordChart'

export interface ChordsDbPosition {
  frets: string
  fingers: string
  barres?: number
  capo?: boolean
}

export interface ChordsDbChord {
  key: string
  suffix: string
  positions: ChordsDbPosition[]
}

/**
 * Converts a chords-db position format to react-chords format
 */
export function convertChordsDbPosition(position: ChordsDbPosition): ChordData {
  // Convert fret string to array of numbers
  const frets = position.frets.split('').map(char => {
    if (char === 'x' || char === 'X') return -1
    return parseInt(char, 10)
  })

  // Convert finger string to array of numbers
  const fingers = position.fingers.split('').map(char => {
    if (char === '0') return 0
    return parseInt(char, 10)
  })

  // Convert barres to array
  const barres = position.barres ? [position.barres] : []

  return {
    frets,
    fingers,
    barres,
    capo: position.capo || false
  }
}

/**
 * Get chord name from chords-db format
 */
export function getChordName(chord: ChordsDbChord): string {
  return `${chord.key}${chord.suffix}`
}
