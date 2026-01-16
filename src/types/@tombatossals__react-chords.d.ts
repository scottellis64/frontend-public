declare module '@tombatossals/react-chords/lib/Chord' {
  import React from 'react'

  interface ChordData {
    frets: number[]
    fingers: number[]
    barres?: number[]
    capo?: boolean
  }

  interface Instrument {
    strings: number
    fretsOnChord: number
    name: string
    tunings: {
      standard: string[]
    }
  }

  interface ChordProps {
    chord: ChordData
    instrument?: 'guitar' | 'ukulele' | Instrument
    lite?: boolean
    height?: number
    width?: number
  }

  const Chord: React.FC<ChordProps>
  export default Chord
}
