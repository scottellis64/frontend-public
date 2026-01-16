import { createAsyncThunk } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'

import {
  setLoading,
  setError,
  clearAudioError,
  removeAudioResource,
  addAudioResource,
  updateAudioResourceState
} from './audio-slice'

import { RootState } from 'store'
import {
  ResourceTypeName,
  ResourceManifest,
  AudioConfig
} from '@fretstop/types'
import config from 'src/config'

// Fetch audio resources thunk
export const fetchAudioResources = createAsyncThunk(
  'audio/fetchResources',
  async (_, { dispatch, getState }) => {
    const state = getState() as RootState

    // Don't fetch if already have resources (simple check)
    if (state.audio.resources.length > 0) {
      return state.audio.resources
    }

    try {
      dispatch(setLoading(true))
      dispatch(clearAudioError())

      const response = await API.get('fretstop', '/api/resources', {
        queryStringParameters: {
          resourceType: ResourceTypeName.AUDIO,
          excludeSameParentResourceType: 'true'
        }
      })
      const audioResources = response.resources || []

      return audioResources
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to fetch audio resources'
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Get audio resource with children thunk
export const getAudioResourceWithChildren = createAsyncThunk(
  'audio/getAudioResourceWithChildren',
  async (audioId: number, { dispatch }) => {
    try {
      dispatch(setLoading(true))
      dispatch(clearAudioError())

      const response = await API.get(
        'fretstop',
        `/api/resources/${audioId}`,
        {}
      )
      const resource = response as ResourceManifest<AudioConfig>

      // Get children if they exist
      const children = (resource.children || []).filter(
        (child): child is ResourceManifest<AudioConfig> =>
          child.resourceType === ResourceTypeName.AUDIO
      )

      return { resource, children }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to fetch audio resource with children'
      dispatch(setError(errorMessage))
      throw new Error(errorMessage)
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Convert audio thunk
export const convertAudio = createAsyncThunk(
  'audio/convertAudio',
  async ({ file, format }: { file: File; format: string }, { dispatch }) => {
    try {
      dispatch(setLoading(true))
      dispatch(clearAudioError())

      const formData = new FormData()
      formData.append('file', file)
      formData.append('format', format)

      const response = await API.post(
        'fretstop',
        config.FFMPEG.ENDPOINTS.CONVERSIONS,
        {
          body: formData
        }
      )

      if (!response.ok) {
        throw new Error('Failed to convert audio file')
      }

      const blob = await response.blob()
      return blob
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to convert audio file'
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Generate speed variations thunk
export const generateSpeedVariations = createAsyncThunk(
  'audio/generateSpeedVariations',
  async (
    { audioId, speeds }: { audioId: number; speeds: number[] },
    { dispatch }
  ) => {
    try {
      dispatch(setLoading(true))
      dispatch(clearAudioError())

      const response = await API.post('fretstop', '/api/tasks/process-media', {
        body: {
          operation: 'generate-speed-variations',
          resourceId: audioId.toString(),
          parameters: {
            speeds,
            audioFormat: 'mp3',
            bitrate: 128
          }
        }
      })

      // Refresh audio resources after generating variations
      dispatch(fetchAudioResources())

      return { jobId: response.jobId }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to generate speed variations'
      dispatch(setError(errorMessage))
      throw new Error(errorMessage)
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Delete audio thunk
export const deleteAudio = createAsyncThunk(
  'audio/deleteAudio',
  async (audioId: number, { dispatch }) => {
    try {
      // First delete from API
      await API.del('fretstop', `/api/resources`, {
        body: { resourceId: audioId }
      })

      // Then update local state (no refresh needed since cascade delete handles everything)
      dispatch(removeAudioResource(audioId))

      return audioId
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete audio'
      dispatch(setError(errorMessage))
      throw error
    }
  }
)

// Update audio resource thunk
export const updateAudioResourceThunk = createAsyncThunk(
  'audio/updateAudioResource',
  async (
    {
      id,
      updates
    }: { id: number; updates: Partial<ResourceManifest<AudioConfig>> },
    { dispatch }
  ) => {
    try {
      // Remove the id field from updates since it shouldn't be updated
      const { id, ...updateData } = updates

      await API.put('fretstop', '/api/resources', {
        body: {
          resourceUpdate: {
            id: id,
            ...updateData
          }
        }
      })

      dispatch(updateAudioResourceState({ id: id, updates: updates }))

      return { id, updates }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to update audio'
      dispatch(setError(errorMessage))
      throw new Error(errorMessage)
    }
  }
)
