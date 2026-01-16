export type CagedPattern = 'C' | 'A' | 'G' | 'E' | 'D' | 'None' | null

export interface PatternPosition {
  string: number
  fret: number
}

export interface PatternShape {
  root: PatternPosition[]
  pattern: PatternPosition[]
}

export type ERelativePattern =
  | '1E'
  | '7F'
  | '6G'
  | '5A'
  | '4B'
  | '3C'
  | '2D'
  | 'None'
  | null

export interface ERelativeShape {
  root: number
  name: string
  pattern: PatternPosition[]
}

export interface ERelativePatternMapped {
  name: string
  epos: number
  closed: boolean
  fretPositions: PatternPosition[]
}
