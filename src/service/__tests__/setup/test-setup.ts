import 'reflect-metadata'
import { vi } from 'vitest'

// Mock Web Audio API
class MockAudioBuffer {
  length: number
  duration: number
  sampleRate: number
  numberOfChannels: number

  constructor(options: {
    length: number
    sampleRate: number
    numberOfChannels: number
  }) {
    this.length = options.length
    this.sampleRate = options.sampleRate
    this.numberOfChannels = options.numberOfChannels
    this.duration = this.length / this.sampleRate
  }
}

class MockAudioContext {
  destination = {}
  sampleRate = 44100

  createGain() {
    return {
      connect: vi.fn(),
      gain: { value: 1 }
    }
  }

  createBufferSource() {
    return {
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      playbackRate: { value: 1 },
      addEventListener: vi.fn()
    }
  }

  createAnalyser() {
    return {
      connect: vi.fn(),
      disconnect: vi.fn(),
      fftSize: 2048,
      smoothingTimeConstant: 0.8,
      frequencyBinCount: 1024,
      getByteFrequencyData: vi.fn()
    }
  }

  decodeAudioData(buffer: ArrayBuffer) {
    return Promise.resolve(
      new MockAudioBuffer({
        length: buffer.byteLength,
        sampleRate: this.sampleRate,
        numberOfChannels: 2
      })
    )
  }

  resume() {
    return Promise.resolve()
  }

  close() {
    return Promise.resolve()
  }

  get state() {
    return 'running' as AudioContextState
  }

  get currentTime() {
    return 0
  }
}

// Add Web Audio API mocks to global
global.AudioBuffer = MockAudioBuffer as any
global.AudioContext = MockAudioContext as any

// Mock WaveSurfer
vi.mock('wavesurfer.js', () => ({
  default: {
    create: vi.fn().mockReturnValue({
      on: vi.fn(),
      destroy: vi.fn(),
      load: vi.fn(),
      seekTo: vi.fn(),
      playPause: vi.fn(),
      stop: vi.fn(),
      play: vi.fn(),
      pause: vi.fn(),
      getDuration: vi.fn().mockReturnValue(100),
      getCurrentTime: vi.fn().mockReturnValue(0)
    })
  }
}))

vi.mock('wavesurfer.js/dist/plugins/regions.js', () => ({
  default: {
    create: vi.fn().mockReturnValue({
      on: vi.fn(),
      un: vi.fn(),
      getRegions: vi.fn().mockReturnValue([]),
      addRegion: vi.fn().mockReturnValue({ id: 'region1' }),
      removeRegion: vi.fn()
    })
  }
}))

vi.mock('wavesurfer.js/dist/plugins/timeline.js', () => ({
  default: {
    create: vi.fn()
  }
}))
