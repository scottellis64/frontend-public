# Audio Visualizer Components

This directory contains enhanced audio visualization components built with Wavesurfer.js that provide advanced audio playback and looping capabilities.

## Components

### AudioVisualizer

A React component that renders audio waveforms with interactive regions for looping.

**Features:**
- Waveform visualization with customizable styling
- Interactive region selection and management
- Timeline display with time markers
- Real-time position synchronization
- TypeScript support with full type definitions

**Props:**
- `audioUrl`: URL of the audio file to visualize
- `height`: Height of the waveform (default: 120px)
- `waveColor`: Color of the waveform bars
- `progressColor`: Color of the progress indicator
- `cursorColor`: Color of the playback cursor
- `onReady`: Callback when audio is loaded
- `onPlay`: Callback when playback starts
- `onPause`: Callback when playback pauses
- `onSeek`: Callback when seeking occurs
- `onRegionUpdate`: Callback when regions change
- `onRegionClick`: Callback when a region is clicked
- `onRegionDoubleClick`: Callback when a region is double-clicked

**Ref Methods:**
- `addRegion(region)`: Add a new looping region
- `removeRegion(id)`: Remove a region by ID
- `clearRegions()`: Remove all regions
- `getRegions()`: Get all current regions
- `setActiveRegion(id)`: Highlight a specific region
- `setRegionLoop(id, loop)`: Enable/disable looping for a specific region
- `seekTo(time)`: Seek to a specific time position
- `getCurrentTime()`: Get current playback position
- `getDuration()`: Get total audio duration

### EnhancedAudioPlayer

A complete audio player that combines the AudioVisualizer with playback controls.

**Features:**
- Integrated waveform visualization
- Multiple overlapping looping regions
- Variable speed playback (0.5x - 2.0x)
- Region management UI
- Synchronized display with audio position
- Integration with existing audio API

**Props:**
- `audioId`: ID of the audio resource to play
- `speed`: Playback speed (default: 1.0)
- `onSpeedChange`: Callback when speed changes

## Usage

### Basic Usage

```tsx
import { EnhancedAudioPlayer } from 'components'

function MyComponent() {
  const [audioId, setAudioId] = useState<number | null>(null)
  const [speed, setSpeed] = useState(1.0)

  return (
    <EnhancedAudioPlayer
      audioId={audioId}
      speed={speed}
      onSpeedChange={setSpeed}
    />
  )
}
```

### Advanced Usage with Custom Visualizer

```tsx
import { AudioVisualizer, AudioVisualizerRef } from 'components'
import { useRef } from 'react'

function MyComponent() {
  const visualizerRef = useRef<AudioVisualizerRef>(null)

  const addCustomRegion = () => {
    if (visualizerRef.current) {
      visualizerRef.current.addRegion({
        start: 10,
        end: 20,
        color: 'rgba(255, 0, 0, 0.2)',
        content: 'Custom Region'
      })
    }
  }

  return (
    <div>
      <AudioVisualizer
        ref={visualizerRef}
        audioUrl="/path/to/audio.mp3"
        onRegionUpdate={(regions) => console.log('Regions:', regions)}
      />
      <button onClick={addCustomRegion}>Add Region</button>
    </div>
  )
}
```

## Key Features

### Multiple Overlapping Regions

The visualizer supports creating multiple regions that can overlap, allowing for complex practice workflows:

1. **Create a main region** for the entire section you want to practice
2. **Add sub-regions** for specific phrases or techniques
3. **Switch between regions** without deleting or resizing existing ones
4. **Visual organization** with different colors and labels

### Variable Speed Playback

- Speed range: 0.5x to 2.0x
- Pitch preservation (when using appropriate audio processing)
- Real-time speed adjustment
- Visual feedback in the waveform

### Region Management

- **Add Region**: Creates a new looping region at the current position
- **Remove Region**: Deletes a specific region
- **Clear All**: Removes all regions
- **Click to Select**: Click a region to make it active
- **Double-click to Play**: Double-click a region to start playback from that region
- **Loop Toggle**: Enable/disable looping for the selected region
- **Visual Indicators**: Looping regions show a 🔄 icon in the region list

## Integration

The components integrate seamlessly with the existing FretStop audio infrastructure:

- Uses `useAudioApi` hook for audio resource management
- Compatible with S3-based audio storage
- Follows existing component patterns and styling
- TypeScript support with proper type definitions

## Demo

Visit `/enhanced-audio` to see the enhanced audio player in action with sample audio files.

## Dependencies

- `wavesurfer.js`: Core audio visualization library
- `@wavesurfer/react`: React wrapper for Wavesurfer.js
- `@mui/material`: UI components and styling
- `@fretstop/types`: Type definitions for audio resources
