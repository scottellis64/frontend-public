import { describe, it, expect, beforeEach, vi } from 'vitest'
import { container } from 'tsyringe'
import { getTestContainerWithRealAudioService } from './setup'
import { AUDIO_TOKENS, WebAudioService } from 'service'
import { configureStore } from '@reduxjs/toolkit'
import { audioReducer } from 'store'

describe('WebAudioService', () => {
  let service: WebAudioService
  let mockDecodeAudioData: ReturnType<typeof vi.fn>
  let mockFetch: ReturnType<typeof vi.fn>
  let mockGainNode: {
    connect: ReturnType<typeof vi.fn>
    gain: { value: number }
  }
  let mockAudioContext: {
    createGain: ReturnType<typeof vi.fn>
    destination: {}
    resume: ReturnType<typeof vi.fn>
    close: ReturnType<typeof vi.fn>
    decodeAudioData: ReturnType<typeof vi.fn>
  }
  let originalFetch: typeof global.fetch

  beforeEach(async () => {
    vi.clearAllMocks()
    getTestContainerWithRealAudioService()

    // Create a test Redux store
    const store = configureStore({
      reducer: {
        audio: audioReducer
      }
    })

    // Mock the store import in the service
    vi.doMock('../../store/store', () => ({
      store: {
        dispatch: store.dispatch,
        getState: store.getState
      }
    }))

    // Save original fetch
    originalFetch = global.fetch

    // Set up mock gain node
    mockGainNode = {
      connect: vi.fn(),
      gain: { value: 1 }
    }

    // Set up mock decode audio data
    mockDecodeAudioData = vi.fn().mockImplementation(buffer => {
      return Promise.resolve(
        new AudioBuffer({
          length: buffer.byteLength,
          sampleRate: 44100,
          numberOfChannels: 2
        })
      )
    })

    // Set up mock audio context
    mockAudioContext = {
      createGain: vi.fn().mockReturnValue(mockGainNode),
      destination: {},
      resume: vi.fn().mockResolvedValue(undefined),
      close: vi.fn(),
      decodeAudioData: mockDecodeAudioData
    }

    // Mock AudioContext constructor
    global.AudioContext = vi.fn().mockImplementation(() => mockAudioContext)

    // Mock fetch
    mockFetch = vi.fn().mockResolvedValue({
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(1000))
    })
    global.fetch = mockFetch

    // Mock AudioContext close method for loadAudio test
    const mockClose = vi.fn().mockResolvedValue(undefined)
    global.AudioContext = vi.fn().mockImplementation(() => ({
      ...mockAudioContext,
      close: mockClose
    }))

    // Mock crypto.randomUUID
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      '00000000-0000-0000-0000-000000000000'
    )

    // Create service instance
    service = container.resolve<WebAudioService>(AUDIO_TOKENS.AUDIO_SERVICE)
    await service.initialize()
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('should initialize with default state', async () => {
    // First add a track to initialize the state
    const controls = service.getControls('test-audio-id')
    expect(controls).toBeDefined()

    const testBuffer = new AudioBuffer({
      length: 1000,
      sampleRate: 44100,
      numberOfChannels: 2
    })

    await controls!.addTrack({
      id: 'main',
      type: 'full',
      buffer: testBuffer,
      duration: 10,
      metadata: { name: 'Test Track' }
    })

    const state = service.getState('test-audio-id')

    expect(state).toEqual({
      isPlaying: false,
      currentTime: 0,
      duration: testBuffer.duration, // Use actual buffer duration
      speed: 1,
      volume: 1,
      tracks: expect.any(Map),
      regions: expect.any(Map),
      activeRegionId: undefined
    })
  })

  it('should initialize audio context', async () => {
    // Initialize the service - AudioContext is not created during initialize
    await service.initialize()
    // AudioContext is only created when needed (e.g., during playback)
    expect(global.AudioContext).not.toHaveBeenCalled()
  })

  it('should load audio', async () => {
    const buffer = await service.loadAudio('test.mp3')

    expect(mockFetch).toHaveBeenCalledWith('test.mp3')
    expect(mockDecodeAudioData).toHaveBeenCalledWith(expect.any(ArrayBuffer))
    expect(buffer).toBeInstanceOf(AudioBuffer)
  })

  it('should manage regions', () => {
    // First add a track to initialize the state
    const controls = service.getControls('test-audio-id')
    controls!.addTrack({
      id: 'main',
      type: 'full',
      buffer: new AudioBuffer({
        length: 1000,
        sampleRate: 44100,
        numberOfChannels: 2
      }),
      duration: 10,
      metadata: { name: 'Test Track' }
    })

    const regionId = controls!.addRegion({
      start: 0,
      end: 10,
      loop: false,
      label: 'Test Region'
    })

    expect(regionId).toBeDefined()

    const state = service.getState('test-audio-id')
    expect(state?.regions.size).toBe(1)
    const region = state?.regions.get(regionId)
    expect(region).toEqual({
      id: regionId,
      start: 0,
      end: 10,
      loop: false,
      label: 'Test Region'
    })

    controls!.removeRegion(regionId)
    expect(service.getState('test-audio-id')?.regions.size).toBe(0)
  })

  it('should handle region looping', () => {
    // First add a track to initialize the state
    const controls = service.getControls('test-audio-id')
    controls!.addTrack({
      id: 'main',
      type: 'full',
      buffer: new AudioBuffer({
        length: 1000,
        sampleRate: 44100,
        numberOfChannels: 2
      }),
      duration: 10,
      metadata: { name: 'Test Track' }
    })

    const regionId = controls!.addRegion({
      start: 0,
      end: 10,
      loop: false,
      label: 'Test Region'
    })

    controls!.setRegionLoop(regionId, true)
    const state = service.getState('test-audio-id')
    const region = state?.regions.get(regionId)
    expect(region?.loop).toBe(true)
  })

  it('should notify state changes', async () => {
    const onStateChange = vi.fn()
    service.onStateChange = onStateChange

    // First add a track to initialize the state
    const controls = service.getControls('test-audio-id')
    const testBuffer = new AudioBuffer({
      length: 1000,
      sampleRate: 44100,
      numberOfChannels: 2
    })

    await controls!.addTrack({
      id: 'main',
      type: 'full',
      buffer: testBuffer,
      duration: 10,
      metadata: { name: 'Test Track' }
    })

    controls!.setVolume(0.5)

    // The service should have been called twice: once when adding the track, once when setting volume
    expect(onStateChange).toHaveBeenCalledTimes(2)

    // First call: when track is added (volume starts at 1)
    expect(onStateChange).toHaveBeenNthCalledWith(1, 'test-audio-id', {
      isPlaying: false,
      currentTime: 0,
      duration: testBuffer.duration, // Use actual buffer duration
      speed: 1,
      volume: 1, // Initial volume
      tracks: expect.any(Map),
      regions: expect.any(Map),
      activeRegionId: '00000000-0000-0000-0000-000000000000' // Mock UUID from crypto.randomUUID
    })

    // Second call: when volume is set to 0.5
    expect(onStateChange).toHaveBeenNthCalledWith(2, 'test-audio-id', {
      isPlaying: false,
      currentTime: 0,
      duration: testBuffer.duration, // Use actual buffer duration
      speed: 1,
      volume: 0.5, // Updated volume
      tracks: expect.any(Map),
      regions: expect.any(Map),
      activeRegionId: '00000000-0000-0000-0000-000000000000' // Mock UUID from crypto.randomUUID
    })
  })

  it('should handle AudioContext errors gracefully', async () => {
    // Mock console.error to suppress error logs in tests
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Create a service with a failing AudioContext
    const failingAudioContext = {
      ...mockAudioContext,
      state: 'closed' as AudioContextState,
      createBufferSource: vi.fn().mockImplementation(() => {
        throw new Error('AudioContext error')
      })
    }

    // Replace the global AudioContext with our failing mock
    global.AudioContext = vi.fn().mockImplementation(() => failingAudioContext)

    const service = container.resolve<WebAudioService>(
      AUDIO_TOKENS.AUDIO_SERVICE
    )
    await service.initialize()

    const controls = service.getControls('test-audio-id')

    // Try to play - should not throw and should handle error gracefully
    await expect(controls!.play()).resolves.not.toThrow()

    // Verify error was logged
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringMatching(/Failed to recover AudioContext/)
    )

    consoleSpy.mockRestore()
  })
})
