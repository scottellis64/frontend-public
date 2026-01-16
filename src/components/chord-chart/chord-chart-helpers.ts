import { ChordChartConfig } from '@fretstop/types'
import { ChordChartViewerProps, ChordChartItem } from './ChordChartViewer'

/**
 * Convert a ChordChartConfig from the database to ChordChartViewerProps
 * for rendering in the ChordChartViewer component
 */
export function configToViewerProps(
  config: ChordChartConfig
): ChordChartViewerProps {
  return {
    chords: config.chords,
    spacing: config.spacing,
    sx: {}
  }
}

/**
 * Convert ChordChartViewerProps back to a ChordChartConfig for saving
 * to the database
 */
export function viewerPropsToConfig(
  props: ChordChartViewerProps,
  id: string,
  type: 'chord_chart'
): ChordChartConfig {
  return {
    id,
    type: type as any, // Will be converted to ResourceTypeName.CHORD_CHART
    chords: props.chords,
    spacing: props.spacing
  }
}

/**
 * Create a sample ChordChartConfig with common open chords
 */
export function createSampleChordChartConfig(id: string): ChordChartConfig {
  return {
    id,
    type: 'chord_chart' as any,
    title: 'Basic Open Chords',
    description: 'Essential open chords for beginners',
    chords: [
      {
        id: 'c-major',
        name: 'C',
        chord: {
          frets: [0, 3, 2, 0, 1, 0],
          fingers: [0, 3, 2, 0, 1, 0],
          barres: [],
          capo: false
        }
      },
      {
        id: 'a-minor',
        name: 'Am',
        chord: {
          frets: [0, 0, 2, 2, 1, 0],
          fingers: [0, 0, 2, 3, 1, 0],
          barres: [],
          capo: false
        }
      },
      {
        id: 'e-minor',
        name: 'Em',
        chord: {
          frets: [0, 2, 2, 0, 0, 0],
          fingers: [0, 1, 2, 0, 0, 0],
          barres: [],
          capo: false
        }
      },
      {
        id: 'g-major',
        name: 'G',
        chord: {
          frets: [3, 2, 0, 0, 0, 3],
          fingers: [2, 1, 0, 0, 0, 3],
          barres: [],
          capo: false
        }
      }
    ],
    spacing: 2
  }
}

/**
 * Validate that a ChordChartConfig has all required fields
 */
export function validateChordChartConfig(
  config: Partial<ChordChartConfig>
): config is ChordChartConfig {
  return (
    config.id !== undefined &&
    config.type !== undefined &&
    Array.isArray(config.chords) &&
    config.chords.every(
      chord =>
        typeof chord.id === 'string' &&
        chord.chord &&
        Array.isArray(chord.chord.frets) &&
        Array.isArray(chord.chord.fingers)
    )
  )
}

/**
 * Add a chord to a ChordChartConfig
 */
export function addChordToConfig(
  config: ChordChartConfig,
  chord: ChordChartItem
): ChordChartConfig {
  return {
    ...config,
    chords: [...config.chords, chord]
  }
}

/**
 * Remove a chord from a ChordChartConfig by id
 */
export function removeChordFromConfig(
  config: ChordChartConfig,
  chordId: string
): ChordChartConfig {
  return {
    ...config,
    chords: config.chords.filter(c => c.id !== chordId)
  }
}

/**
 * Update a chord in a ChordChartConfig
 */
export function updateChordInConfig(
  config: ChordChartConfig,
  chordId: string,
  updates: Partial<ChordChartItem>
): ChordChartConfig {
  return {
    ...config,
    chords: config.chords.map(c =>
      c.id === chordId ? { ...c, ...updates } : c
    )
  }
}
