# Chord Chart Components

This directory contains components for displaying and managing guitar chord charts.

## Components

### ChordChart
Displays a single chord diagram with fingering information.

### ChordSelector
A selector component for choosing chords from a database of chord positions.

### ChordChartViewer
A widget that displays multiple chord charts in a responsive grid layout. This component is designed to work with the resource system and can be saved to the database.

## Database Integration

### ChordChartConfig Type

The `ChordChartConfig` interface is defined in `@fretstop/types` and represents how chord chart data is stored in the database:

```typescript
export interface ChordChartConfig extends BaseResourceConfig {
  type: ResourceTypeName.CHORD_CHART
  title?: string
  description?: string
  chords: Array<{
    id: string
    name?: string
    chord: {
      frets: number[]      // Fret positions for each string (0 = open, -1 = muted)
      fingers: number[]    // Finger numbers (0 = open, 1-4 = fingers)
      barres?: number[]    // Array of fret numbers where barres should be drawn
      capo?: boolean       // Whether a capo is used
    }
  }>
  spacing?: number         // Grid spacing between chord charts
}
```

## Creating a Chord Chart Resource

### Example: Creating a resource with the API

```typescript
import { useResources } from 'hooks'
import { ResourceTypeName } from '@fretstop/types'
import { createSampleChordChartConfig } from 'components/chord-chart'

const { createResource } = useResources()

// Create a new chord chart resource
const createChordChartResource = async () => {
  const resource = await createResource({
    name: 'My Chord Progression',
    resourceType: ResourceTypeName.CHORD_CHART,
    description: 'A simple chord progression for practice',
    config: {
      type: ResourceTypeName.CHORD_CHART,
      id: 'temp-id', // Will be replaced by server
      title: 'Basic Progression',
      description: 'I-IV-V progression in C major',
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
          id: 'f-major',
          name: 'F',
          chord: {
            frets: [1, 3, 3, 2, 1, 1],
            fingers: [1, 3, 4, 2, 1, 1],
            barres: [1],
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
  })
  
  return resource
}
```

## Displaying a Chord Chart Resource

### Example: Using ChordChartViewer with a resource config

```typescript
import { ChordChartViewer, configToViewerProps } from 'components/chord-chart'
import { ChordChartConfig } from '@fretstop/types'

interface ChordChartWidgetProps {
  config: ChordChartConfig
}

const ChordChartWidget: React.FC<ChordChartWidgetProps> = ({ config }) => {
  const viewerProps = configToViewerProps(config)
  
  return <ChordChartViewer {...viewerProps} />
}
```

## Helper Functions

The `chord-chart-helpers.ts` file provides utility functions for working with ChordChartConfig:

### `configToViewerProps(config: ChordChartConfig): ChordChartViewerProps`
Converts a database config to viewer component props.

### `viewerPropsToConfig(props, id, type): ChordChartConfig`
Converts viewer props back to a config for saving.

### `createSampleChordChartConfig(id: string): ChordChartConfig`
Creates a sample config with common open chords.

### `validateChordChartConfig(config): boolean`
Validates that a config has all required fields.

### `addChordToConfig(config, chord): ChordChartConfig`
Adds a chord to an existing config.

### `removeChordFromConfig(config, chordId): ChordChartConfig`
Removes a chord by ID from a config.

### `updateChordInConfig(config, chordId, updates): ChordChartConfig`
Updates a specific chord in a config.

## Usage Examples

### Basic Usage

```typescript
import { ChordChartViewer } from 'components/chord-chart'

<ChordChartViewer
  chords={[
    {
      id: 'em',
      name: 'Em',
      chord: {
        frets: [0, 2, 2, 0, 0, 0],
        fingers: [0, 1, 2, 0, 0, 0]
      }
    }
  ]}
  spacing={2}
/>
```

### Using with Stored Resources

```typescript
import { useResources } from 'hooks'
import { ChordChartViewer, configToViewerProps } from 'components/chord-chart'
import { ResourceTypeName } from '@fretstop/types'

const MyChordChartPage = () => {
  const { resources, loading } = useResources({
    resourceType: ResourceTypeName.CHORD_CHART
  })
  
  if (loading) return <div>Loading...</div>
  
  return (
    <div>
      {resources.map(resource => {
        const viewerProps = configToViewerProps(resource.config)
        return (
          <div key={resource.id}>
            <h2>{resource.name}</h2>
            <ChordChartViewer {...viewerProps} />
          </div>
        )
      })}
    </div>
  )
}
```

### Creating a Sample Chord Chart

```typescript
import { createSampleChordChartConfig } from 'components/chord-chart'
import { useResources } from 'hooks'

const CreateSampleChordChart = () => {
  const { createResource } = useResources()
  
  const handleCreate = async () => {
    const config = createSampleChordChartConfig('temp-id')
    
    await createResource({
      name: 'Basic Open Chords',
      resourceType: ResourceTypeName.CHORD_CHART,
      config
    })
  }
  
  return <button onClick={handleCreate}>Create Sample</button>
}
```

## Integration with Widget System

The ChordChartViewer can be used as a widget within the WidgetContainer:

```typescript
import { WidgetContainer, WidgetItem } from 'components/widgets'
import { ChordChartViewer } from 'components/chord-chart'

const mockChordWidget: WidgetItem = {
  id: 'chord-1',
  resourceType: 'chord_chart',
  title: 'Practice Chords',
  content: (
    <ChordChartViewer
      chords={[...]}
      spacing={2}
    />
  )
}

<WidgetContainer widgets={[mockChordWidget]} />
```

## Storybook

See `ChordChart.stories.tsx`, `ChordSelector.stories.tsx`, and `ChordChartViewer.stories.tsx` for interactive examples and documentation.
