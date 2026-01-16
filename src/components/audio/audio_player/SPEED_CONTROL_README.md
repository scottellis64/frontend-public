# Speed Control Feature

## Overview

The AudioPlayer now includes a sophisticated speed control system that allows users to play audio at different speeds (25%, 50%, 75%, 100%) while maintaining pitch. The system automatically generates speed variations on-demand and provides download capabilities.

## Features

### 1. **Discrete Speed Selection**
- Four preset speeds: 25%, 50%, 75%, 100%
- Visual buttons for each speed option
- Clear indication of currently selected speed

### 2. **On-Demand Generation**
- Missing speed variations show a "generate" icon
- Click to generate the speed variation
- Real-time progress indication during generation
- WebSocket notifications for completion

### 3. **Automatic Speed Detection**
- Automatically detects existing child audio resources
- Checks for `speedMultiplier` in audio config
- Updates available speeds dynamically

### 4. **Batch Operations**
- "Generate All Speeds" - Creates all missing speed variations
- "Download All Speeds" - Downloads all generated variations (except 100%)

### 5. **Real-Time Updates**
- WebSocket integration for job completion notifications
- Automatic UI updates when generation completes
- Visual feedback during processing

## Architecture

### Components

#### `SpeedControl.tsx`
Main component that handles:
- Speed selection UI
- Generation requests
- WebSocket listening
- Download management

#### `AudioPlayer.tsx`
Updated to integrate SpeedControl:
- Removed slider-based speed control
- Added SpeedControl component
- Passes audioId and speed handlers

### Hooks

#### `useAudioApi` (Enhanced)
New methods added:
```typescript
// Get audio resource with all child resources
getAudioResourceWithChildren(audioId: number): Promise<{
  resource: ResourceManifest<AudioConfig>
  children: ResourceManifest<AudioConfig>[]
}>

// Generate speed variations
generateSpeedVariations(audioId: number, speeds: number[]): Promise<{
  jobId: string
}>
```

### API Integration

#### Generate Speed Variations
```typescript
POST /api/media/process
{
  operation: 'generate-speed-variations',
  resourceId: '123',
  parameters: {
    speeds: [0.25, 0.5, 0.75],
    audioFormat: 'mp3',
    bitrate: 128
  }
}
```

#### Get Resource with Children
```typescript
GET /api/resources/:audioId
// Returns resource with children array
```

## Usage

### Basic Usage

The SpeedControl is automatically integrated into the AudioPlayer:

```tsx
<AudioPlayer
  audioId={audioResource.id}
  speed={playbackSpeed}
  onSpeedChange={setPlaybackSpeed}
/>
```

### Standalone Usage

You can also use SpeedControl independently:

```tsx
import { SpeedControl } from 'components/audio/audio_player'

<SpeedControl
  audioId={audioResource.id}
  currentSpeed={0.5}
  onSpeedChange={handleSpeedChange}
  disabled={false}
/>
```

## User Flow

### Scenario 1: Playing at Different Speeds

1. User opens audio player with an audio file
2. SpeedControl shows 4 buttons: 25%, 50%, 75%, 100%
3. Only 100% is initially enabled (highlighted)
4. User clicks 50% button
   - If available: Speed changes immediately
   - If not available: Generation starts automatically

### Scenario 2: Generating Missing Speeds

1. User clicks on a disabled speed button (e.g., 25%)
2. Button shows loading spinner
3. Job is created and sent to media processor
4. "Generating..." chip appears
5. WebSocket receives completion notification
6. Speed becomes available and enabled
7. User can now play at that speed

### Scenario 3: Bulk Operations

1. User clicks the menu icon (⋮)
2. Selects "Generate All Speeds"
3. All missing speeds are generated in one job
4. Progress indicator shows generation status
5. When complete, all speeds become available

### Scenario 4: Downloading Speed Variations

1. User generates some speed variations
2. Opens the menu (⋮)
3. Selects "Download All Speeds"
4. Each variation downloads sequentially
5. Files are saved with descriptive names

## Technical Details

### Speed Multiplier Storage

Child audio resources store their speed using `speedMultiplier` in config:

```typescript
{
  id: 456,
  parent_id: 123,
  resourceType: 'AUDIO',
  config: {
    type: 'AUDIO',
    s3Key: 'audio/song_speed_0_25.mp3',
    speedMultiplier: 0.25  // Indicates 25% speed
  }
}
```

### WebSocket Message Format

```typescript
{
  type: 'jobUpdate',
  job: {
    jobId: '550e8400-e29b-41d4-a716-446655440000',
    status: 'COMPLETED',
    operation: 'generate-speed-variations',
    resourceId: '123'
  }
}
```

### State Management

The SpeedControl maintains several state variables:

```typescript
availableSpeeds: Set<number>         // Available speed multipliers
speedResources: Map<number, Resource> // Map of speed -> resource
generatingSpeeds: Set<number>         // Currently generating speeds
pendingJobId: string | null           // Active job ID
```

## Error Handling

### Generation Failures
- Displays error in console
- Removes loading state
- Allows retry
- User can try individual speeds or batch again

### Network Errors
- API errors are caught and logged
- UI returns to previous state
- User can retry operation

### Missing Resources
- Gracefully handles missing child resources
- Shows all speeds as "generate" if none exist
- Validates resources before download attempts

## Performance Considerations

### Lazy Loading
- Child resources loaded only when needed
- Cached after first load
- Re-fetched only on explicit refresh

### Download Throttling
- 500ms delay between sequential downloads
- Prevents browser blocking
- Provides better UX

### WebSocket Efficiency
- Single WebSocket connection for all updates
- Filters messages by jobId
- Cleans up listeners appropriately

## Future Enhancements

### Potential Improvements
1. **Custom Speeds**: Allow user to enter custom speed values
2. **Speed Presets**: Save favorite speed combinations
3. **Progress Bar**: Show generation progress percentage
4. **Cancel Generation**: Ability to cancel in-progress jobs
5. **Quality Selection**: Choose between bitrates/formats
6. **Batch Processing**: Queue multiple audio files
7. **Offline Support**: Cache generated speeds locally

### Backend Integration Ideas
1. **Pre-generation**: Auto-generate common speeds on upload
2. **Smart Caching**: Cache popular speed variations
3. **Priority Queue**: Prioritize user-initiated generations
4. **Notifications**: Email/push when large batches complete

## Testing

### Manual Testing Checklist

- [ ] Initial load shows correct available speeds
- [ ] 100% speed is always available
- [ ] Generate button works for missing speeds
- [ ] Loading states display correctly
- [ ] WebSocket updates trigger UI refresh
- [ ] Speed change affects playback immediately
- [ ] Generate All creates all missing speeds
- [ ] Download All downloads correct files
- [ ] Error states handled gracefully
- [ ] Component works with null audioId
- [ ] Disabled state prevents interactions

### Integration Tests

```typescript
describe('SpeedControl', () => {
  it('should load available speeds on mount')
  it('should generate missing speed when clicked')
  it('should update UI on websocket message')
  it('should download speed variation')
  it('should handle generation errors gracefully')
})
```

## Troubleshooting

### Speeds Not Appearing
**Problem**: Generated speeds don't show up after job completes
**Solution**: Check that:
- WebSocket connection is active
- Job jobId matches pendingJobId
- Resource hierarchy is refreshed
- speedMultiplier is set in child config

### Generation Taking Too Long
**Problem**: Speed generation seems stuck
**Solution**: 
- Check CloudWatch logs for media processor
- Verify ffmpeg is working correctly
- Check DynamoDB for job status
- Look for failed jobs in the database

### Download Not Working
**Problem**: Download buttons don't trigger downloads
**Solution**:
- Verify S3 presigned URLs are generated
- Check CORS settings on S3 bucket
- Ensure browser allows downloads
- Check console for errors

## Related Documentation

- [Generate Speed Variations Operation](/packages/media-processor/src/operations/SPEED_VARIATIONS_USAGE.md)
- [Audio API Hook](/packages/frontend/src/hooks/useAudioApi.ts)
- [WebSocket Hook](/packages/frontend/src/hooks/useWebSocket.ts)
- [Media Processor](/packages/media-processor/README.md)

