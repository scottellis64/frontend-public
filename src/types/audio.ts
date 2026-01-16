// Serializable track metadata for Redux state
export interface AudioTrackMetadata {
  id: string
  type: 'stem' | 'full'
  duration: number
  volume?: number
  metadata?: {
    instrument?: string
    name?: string
  }
}

// Full track with audio buffer (not stored in Redux)
export interface AudioTrack extends AudioTrackMetadata {
  buffer: AudioBuffer
  gainNode?: GainNode
  sourceNode?: AudioBufferSourceNode
}

export interface AudioState {
  isPlaying: boolean
  currentTime: number
  duration: number
  speed: number
  volume: number
  tracks: ReadonlyMap<AudioTrackMetadata['id'], AudioTrackMetadata>
  regions: ReadonlyMap<AudioRegion['id'], AudioRegion>
  activeRegionId?: string
}

export interface AudioRegion {
  id: string
  start: number
  end: number
  loop: boolean
  color?: string
  label?: string
}

export interface AudioControls {
  // Playback controls
  play: () => void
  pause: (options?: { updatePausedAt?: boolean }) => void
  stop: () => void
  seek: (time: number) => void
  setSpeed: (speed: number) => void
  setVolume: (volume: number) => void

  // Track management
  addTrack: (
    track: Omit<AudioTrack, 'sourceNode' | 'gainNode'>
  ) => Promise<void>
  removeTrack: (trackId: string) => void
  getTrackVolume: (trackId: string) => number
  setTrackVolume: (trackId: string, volume: number) => void

  // Region controls
  addRegion: (region: Omit<AudioRegion, 'id'>) => string
  removeRegion: (regionId: string) => void
  updateRegion: (regionId: string, start: number, end: number) => void
  updateRegionLabel: (regionId: string, label: string) => void
  getRegions: () => AudioRegion[]
  setRegionLoop: (regionId: string, loop: boolean) => void
  playRegion: (regionId: string) => void

  // Visualization
  getVisualizationData: () => Uint8Array | null
}
