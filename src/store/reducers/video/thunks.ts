import { createAsyncThunk } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'

import {
  setLoading,
  setVideos,
  setTagsLoading,
  setTagStats,
  setError,
  removeVideo
} from './video-slice'

import { RootState } from 'store'
import { ResourceTypeName } from '@fretstop/types'

// Fetch videos thunk
export const fetchVideos = createAsyncThunk(
  'video/fetchVideos',
  async (_, { dispatch, getState }) => {
    const state = getState() as RootState

    // Don't fetch if already initialized (regardless of video count)
    // This correctly handles users with zero videos and prevents unnecessary API calls
    if (state.video.initialized) {
      console.log('Videos already initialized, returning cached state')
      return state.video.videos
    }

    try {
      dispatch(setLoading(true))
      dispatch(setError(null))

      console.log('Fetching videos from API...')
      const response = await API.get('fretstop', '/api/resources', {
        queryStringParameters: {
          resourceType: ResourceTypeName.VIDEO
        }
      })
      const videoResources = response.resources || []

      console.log(`Fetched ${videoResources.length} videos from API`)
      dispatch(setVideos(videoResources))
      return videoResources
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch videos'
      console.error('Failed to fetch videos:', errorMessage)
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Fetch video tag stats thunk
export const fetchVideoTagStats = createAsyncThunk(
  'video/fetchVideoTagStats',
  async (_, { dispatch, getState }) => {
    const state = getState() as RootState

    // Don't fetch if already initialized (unless forced)
    if (state.video.tagStatsInitialized) {
      return state.video.tagStats
    }

    try {
      dispatch(setTagsLoading(true))
      dispatch(setError(null))

      const response = await API.get(
        'fretstop',
        '/api/tags/get-resource-tag-stats',
        {}
      )
      const tagStats = response.tagStats || []

      dispatch(setTagStats(tagStats))
      return tagStats
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to fetch tag statistics'
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setTagsLoading(false))
    }
  }
)

// Force refresh videos (for after CRUD operations)
export const refreshVideos = createAsyncThunk(
  'video/refreshVideos',
  async (_, { dispatch }) => {
    try {
      dispatch(setLoading(true))
      dispatch(setError(null))

      const response = await API.get('fretstop', '/api/resources', {
        queryStringParameters: {
          resourceType: 'video'
        }
      })
      const videoResources = response.resources || []

      dispatch(setVideos(videoResources))
      return videoResources
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to refresh videos'
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }
)

// Force refresh tag stats (for after CRUD operations)
export const refreshTagStats = createAsyncThunk(
  'video/refreshTagStats',
  async (_, { dispatch }) => {
    try {
      dispatch(setTagsLoading(true))
      dispatch(setError(null))

      const response = await API.get(
        'fretstop',
        '/api/tags/get-resource-tag-stats',
        {}
      )
      const tagStats = response.tagStats || []

      dispatch(setTagStats(tagStats))
      return tagStats
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to refresh tag statistics'
      dispatch(setError(errorMessage))
      throw error
    } finally {
      dispatch(setTagsLoading(false))
    }
  }
)

// Delete video thunk
export const deleteVideo = createAsyncThunk(
  'video/deleteVideo',
  async (videoId: number, { dispatch }) => {
    try {
      await API.del('fretstop', `/api/resources`, {
        body: { resourceId: videoId }
      })

      dispatch(removeVideo(videoId))

      // Refresh tag stats after deletion
      dispatch(refreshTagStats())

      return videoId
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete video'
      dispatch(setError(errorMessage))
      throw error
    }
  }
)

// Refresh both videos and tag stats (for after major operations)
export const refreshVideoData = createAsyncThunk(
  'video/refreshVideoData',
  async (_, { dispatch }) => {
    try {
      await Promise.all([
        dispatch(refreshVideos()),
        dispatch(refreshTagStats())
      ])
    } catch (error) {
      console.error('Failed to refresh video data:', error)
      throw error
    }
  }
)
