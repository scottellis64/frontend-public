import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { ResourceManifest, AudioConfig } from '@fretstop/types'
import type { AudioTrackMetadata, AudioRegion } from 'types'
import { loadRegionsFromStorage as loadRegionsFromStorageUtil } from 'utils'
import {
  fetchAudioResources,
  getAudioResourceWithChildren,
  convertAudio,
  generateSpeedVariations,
  deleteAudio,
  updateAudioResourceThunk
} from './thunks'

export interface AudioPlaybackState {
  isPlaying: boolean
  currentTime: number
  duration: number
  speed: number
  volume: number
  tracks: Record<string, AudioTrackMetadata>
  regions: Record<string, AudioRegion>
  activeRegionId?: string
  bufferLoaded: boolean
}

export interface AudioState {
  resources: ResourceManifest<AudioConfig>[]
  loading: boolean
  error: string | null
  // Playback state keyed by audio resource ID
  playback: Record<string, AudioPlaybackState>
}

const initialState: AudioState = {
  resources: [],
  loading: false,
  error: null,
  playback: {}
}

const audioSlice = createSlice({
  name: 'audio',
  initialState,
  reducers: {
    // State management
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearAudioError: state => {
      state.error = null
    },

    // Audio resource management
    addAudioResource: (
      state,
      action: PayloadAction<ResourceManifest<AudioConfig>>
    ) => {
      const newAudio = action.payload

      // Check if audio already exists to prevent duplicates
      const existingIndex = state.resources.findIndex(
        audio => audio.id === newAudio.id
      )

      if (existingIndex === -1) {
        // Audio doesn't exist, add it to the beginning
        state.resources.unshift(newAudio)
      } else {
        // Audio already exists, update it instead of creating duplicate
        state.resources[existingIndex] = newAudio
      }
    },

    updateAudioResourceState: (
      state,
      action: PayloadAction<{
        id: number
        updates: Partial<ResourceManifest<AudioConfig>>
      }>
    ) => {
      const { id, updates } = action.payload
      const audioIndex = state.resources.findIndex(audio => audio.id === id)
      if (audioIndex !== -1) {
        state.resources[audioIndex] = {
          ...state.resources[audioIndex],
          ...updates
        }
      }
    },

    removeAudioResource: (state, action: PayloadAction<number>) => {
      const audioId = action.payload
      state.resources = state.resources.filter(audio => audio.id !== audioId)
    },
    // Initialize playback state for an audio resource
    initializePlayback: (
      state,
      action: PayloadAction<{
        audioId: string
        duration: number
        currentTime?: number
      }>
    ) => {
      const { audioId, duration, currentTime = 0 } = action.payload
      state.playback[audioId] = {
        isPlaying: false,
        currentTime,
        duration,
        speed: 1,
        volume: 1,
        tracks: {},
        regions: {},
        activeRegionId: undefined,
        bufferLoaded: false
      }
    },

    // Load regions from localStorage for an audio resource
    loadRegionsFromStorage: (
      state,
      action: PayloadAction<{ audioId: string }>
    ) => {
      const { audioId } = action.payload
      if (state.playback[audioId]) {
        const storedRegions = loadRegionsFromStorageUtil(audioId)
        const regionsMap: Record<string, AudioRegion> = {}
        storedRegions.forEach((region: AudioRegion) => {
          regionsMap[region.id] = region
        })
        state.playback[audioId].regions = regionsMap
      }
    },

    // Playback controls
    setPlaying: (
      state,
      action: PayloadAction<{ audioId: string; isPlaying: boolean }>
    ) => {
      const { audioId, isPlaying } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].isPlaying = isPlaying
      }
    },

    setCurrentTime: (
      state,
      action: PayloadAction<{ audioId: string; currentTime: number }>
    ) => {
      const { audioId, currentTime } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].currentTime = currentTime
      }
    },

    setSpeed: (
      state,
      action: PayloadAction<{ audioId: string; speed: number }>
    ) => {
      const { audioId, speed } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].speed = speed
      }
    },

    setVolume: (
      state,
      action: PayloadAction<{ audioId: string; volume: number }>
    ) => {
      const { audioId, volume } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].volume = volume
      }
    },

    // Track management
    addTrack: (
      state,
      action: PayloadAction<{ audioId: string; track: AudioTrackMetadata }>
    ) => {
      const { audioId, track } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].tracks[track.id] = track
        state.playback[audioId].bufferLoaded = true
        // Update duration if this is the first track or if it's longer
        if (track.duration > state.playback[audioId].duration) {
          state.playback[audioId].duration = track.duration
        }
      }
    },

    removeTrack: (
      state,
      action: PayloadAction<{ audioId: string; trackId: string }>
    ) => {
      const { audioId, trackId } = action.payload
      if (state.playback[audioId]) {
        delete state.playback[audioId].tracks[trackId]
      }
    },

    setTrackVolume: (
      state,
      action: PayloadAction<{
        audioId: string
        trackId: string
        volume: number
      }>
    ) => {
      const { audioId, trackId, volume } = action.payload
      if (state.playback[audioId]?.tracks[trackId]) {
        state.playback[audioId].tracks[trackId].volume = volume
      }
    },

    // Region management
    addRegion: (
      state,
      action: PayloadAction<{ audioId: string; region: AudioRegion }>
    ) => {
      const { audioId, region } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].regions[region.id] = region
        state.playback[audioId].activeRegionId = region.id
      }
    },

    removeRegion: (
      state,
      action: PayloadAction<{ audioId: string; regionId: string }>
    ) => {
      const { audioId, regionId } = action.payload
      if (state.playback[audioId]) {
        delete state.playback[audioId].regions[regionId]
        if (state.playback[audioId].activeRegionId === regionId) {
          state.playback[audioId].activeRegionId = undefined
        }
      }
    },

    setRegionLoop: (
      state,
      action: PayloadAction<{
        audioId: string
        regionId: string
        loop: boolean
      }>
    ) => {
      const { audioId, regionId, loop } = action.payload
      if (state.playback[audioId]?.regions[regionId]) {
        state.playback[audioId].regions[regionId].loop = loop
      }
    },

    updateRegion: (
      state,
      action: PayloadAction<{
        audioId: string
        regionId: string
        start: number
        end: number
      }>
    ) => {
      const { audioId, regionId, start, end } = action.payload
      if (state.playback[audioId]?.regions[regionId]) {
        state.playback[audioId].regions[regionId].start = start
        state.playback[audioId].regions[regionId].end = end
      }
    },

    updateRegionLabel: (
      state,
      action: PayloadAction<{
        audioId: string
        regionId: string
        label: string
      }>
    ) => {
      const { audioId, regionId, label } = action.payload
      if (state.playback[audioId]?.regions[regionId]) {
        state.playback[audioId].regions[regionId].label = label
      }
    },

    setActiveRegion: (
      state,
      action: PayloadAction<{ audioId: string; regionId?: string }>
    ) => {
      const { audioId, regionId } = action.payload
      if (state.playback[audioId]) {
        state.playback[audioId].activeRegionId = regionId
      }
    },

    // Clean up playback state
    clearPlayback: (state, action: PayloadAction<{ audioId: string }>) => {
      const { audioId } = action.payload
      delete state.playback[audioId]
    }
  },
  extraReducers: builder => {
    builder
      // Fetch audio resources
      .addCase(fetchAudioResources.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAudioResources.fulfilled, (state, action) => {
        state.resources = action.payload
        state.loading = false
        state.error = null
      })
      .addCase(fetchAudioResources.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch audio resources'
      })

      // Get audio resource with children
      .addCase(getAudioResourceWithChildren.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(getAudioResourceWithChildren.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
      })
      .addCase(getAudioResourceWithChildren.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch audio resource'
      })

      // Convert audio
      .addCase(convertAudio.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(convertAudio.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
      })
      .addCase(convertAudio.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to convert audio'
      })

      // Generate speed variations
      .addCase(generateSpeedVariations.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(generateSpeedVariations.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
      })
      .addCase(generateSpeedVariations.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.error.message || 'Failed to generate speed variations'
      })

      // Delete audio
      .addCase(deleteAudio.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteAudio.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
      })
      .addCase(deleteAudio.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to delete audio'
      })

      // Update audio resource
      .addCase(updateAudioResourceThunk.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(updateAudioResourceThunk.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
      })
      .addCase(updateAudioResourceThunk.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to update audio'
      })
  }
})

export const {
  // State management
  setLoading,
  setError,
  clearAudioError,

  // Audio resource management
  addAudioResource,
  updateAudioResourceState,
  removeAudioResource,

  // Playback controls
  initializePlayback,
  loadRegionsFromStorage,
  setPlaying,
  setCurrentTime,
  setSpeed,
  setVolume,
  addTrack,
  removeTrack,
  setTrackVolume,
  addRegion,
  removeRegion,
  setRegionLoop,
  updateRegion,
  updateRegionLabel,
  setActiveRegion,
  clearPlayback
} = audioSlice.actions

export default audioSlice.reducer
