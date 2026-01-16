import React from 'react'
import { Decorator } from '@storybook/react'
import { container } from 'tsyringe'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { AUDIO_TOKENS } from '../src/service/api'
import { AudioService } from '../src/service/api'

// Mock audio service for stories
const mockAudioService: AudioService = {
  initialize: async () => {},
  cleanup: () => {},
  loadAudio: async () =>
    new AudioBuffer({ length: 1000, numberOfChannels: 2, sampleRate: 44100 }),
  getAudioContext: () => new AudioContext(),
  getState: () => ({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    speed: 1,
    volume: 1,
    tracks: new Map(),
    regions: new Map()
  }),
  getControls: () => ({
    play: () => {},
    pause: () => {},
    stop: () => {},
    seek: () => {},
    setSpeed: () => {},
    setVolume: () => {},
    addTrack: async () => {},
    removeTrack: () => {},
    getTrackVolume: () => 1,
    setTrackVolume: () => {},
    addRegion: () => 'region-1',
    removeRegion: () => {},
    getRegions: () => [],
    setRegionLoop: () => undefined,
    playRegion: () => {},
    updateRegion: () => {},
    updateRegionLabel: () => {},
    getVisualizationData: () => null as Uint8Array | null
  }),
  getAudioBuffer: () => undefined,
  storeBuffer: () => {},
  clearActiveAudioId: () => {},
  onStateChange: undefined
}

// Create a mock store
const store = configureStore({
  reducer: {
    guitar: (state = { instances: {}, isDarkMode: false }) => state,
    auth: (
      state = {
        isAuthenticated: true,
        loading: false,
        profileLoaded: true,
        profileLoading: false,
        user: {
          id: '1',
          sub: 'user-123',
          username: 'testuser',
          email: 'test@example.com',
          avatarUrl: null,
          userName: 'Test User',
          firstName: 'Test',
          lastName: 'User'
        }
      }
    ) => state,
    routine: (state = { routines: [], routineList: [], editingContents: {} }) =>
      state,
    video: (state = {}) => state,
    audio: (
      state = { resources: [], loading: false, error: null, playback: {} }
    ) => state
  }
})

export const withServiceProvider: Decorator = (Story, context) => {
  React.useEffect(() => {
    // Register mock services for stories
    container.register(AUDIO_TOKENS.AUDIO_SERVICE, {
      useValue: mockAudioService
    })
    container.register(AUDIO_TOKENS.AUDIO_CONFIG, { useValue: {} })

    return () => {
      container.clearInstances()
    }
  }, [])

  return (
    <Provider store={store}>
      <Story {...context} />
    </Provider>
  )
}
