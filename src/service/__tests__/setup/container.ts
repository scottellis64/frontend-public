import { container } from 'tsyringe'
import { vi } from 'vitest'
import type { AudioService } from '../../api/audio'
import { AUDIO_TOKENS } from '../../api/audio'
import { TIME_STRETCH_TOKENS } from '../../api/time-stretch'

// Mock AudioService implementation
class MockAudioService implements AudioService {
  initialize = vi.fn().mockResolvedValue(undefined)
  cleanup = vi.fn()
  loadAudio = vi
    .fn()
    .mockResolvedValue(
      new AudioBuffer({ length: 1000, sampleRate: 44100, numberOfChannels: 2 })
    )
  getAudioContext = vi.fn().mockReturnValue(new AudioContext())
  getState = vi.fn().mockReturnValue({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    speed: 1,
    volume: 1,
    tracks: new Map(),
    regions: new Map()
  })
  getControls = vi.fn().mockReturnValue({
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    seek: vi.fn(),
    setSpeed: vi.fn(),
    setVolume: vi.fn(),
    addTrack: vi.fn(),
    removeTrack: vi.fn(),
    getTrackVolume: vi.fn(),
    setTrackVolume: vi.fn(),
    addRegion: vi.fn(),
    removeRegion: vi.fn(),
    getRegions: vi.fn(),
    setRegionLoop: vi.fn(),
    playRegion: vi.fn(),
    updateRegion: vi.fn(),
    updateRegionLabel: vi.fn(),
    getVisualizationData: vi.fn().mockReturnValue(null as Uint8Array | null)
  })
  getAudioBuffer = vi.fn().mockReturnValue(undefined)
  storeBuffer = vi.fn()
  clearActiveAudioId = vi.fn()
  onStateChange = vi.fn()
}

// Mock TimeStretchEngine implementation (generic)
class MockTimeStretchEngine {
  createPlayer = vi.fn().mockReturnValue({
    start: vi.fn(),
    stop: vi.fn(),
    connect: vi.fn().mockReturnThis(),
    disconnect: vi.fn(),
    dispose: vi.fn(),
    setPlaybackRate: vi.fn(),
    onstop: undefined
  })
  updateSettings = vi.fn()
}

// Mock AudioConfig
const mockAudioConfig = {
  sampleRate: 44100,
  bufferSize: 2048
}

/**
 * Gets a clean container for testing purposes.
 * This clears all registrations and reinitializes with test implementations.
 */
export function getTestContainer(): typeof container {
  container.clearInstances()

  // Register mock services
  container.register(AUDIO_TOKENS.AUDIO_CONFIG, { useValue: mockAudioConfig })
  container.register(TIME_STRETCH_TOKENS.TIME_STRETCH_ENGINE, {
    useClass: MockTimeStretchEngine
  })
  container.register(AUDIO_TOKENS.AUDIO_SERVICE, { useClass: MockAudioService })

  return container
}

// Export mock classes for direct use in tests
export { MockAudioService, MockTimeStretchEngine }

import { WebAudioService, ToneTimeStretchEngine } from '../../../service/impl'

export function getTestContainerWithRealAudioService(): typeof container {
  container.clearInstances()

  // Register services (using real implementations)
  container.register(AUDIO_TOKENS.AUDIO_CONFIG, { useValue: mockAudioConfig })

  // Use Tone.js time stretch engine
  container.register(TIME_STRETCH_TOKENS.TIME_STRETCH_ENGINE, {
    useClass: ToneTimeStretchEngine
  })

  container.register(AUDIO_TOKENS.AUDIO_SERVICE, {
    useClass: WebAudioService
  }) // Use the real service

  return container
}
