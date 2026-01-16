import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { VideoState, DownloadJob } from 'types'
import {
  ResourceManifest,
  VideoConfig,
  TagStatsManifest
} from '@fretstop/types'

const initialState: VideoState = {
  videos: [],
  tagStats: [],
  downloadJobs: [],
  loading: false,
  tagsLoading: false,
  error: null,
  initialized: false,
  tagStatsInitialized: false
}

const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    // Video actions
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setVideos: (
      state,
      action: PayloadAction<ResourceManifest<VideoConfig>[]>
    ) => {
      state.videos = action.payload
      state.initialized = true
      state.error = null
    },
    addVideo: (state, action: PayloadAction<ResourceManifest<VideoConfig>>) => {
      const newVideo = action.payload

      // Check if video already exists to prevent duplicates
      const existingIndex = state.videos.findIndex(
        video => video.id === newVideo.id
      )

      if (existingIndex === -1) {
        // Video doesn't exist, add it to the beginning
        state.videos.unshift(newVideo)

        // Update tag stats locally if the new video has tags
        if (newVideo.tags && newVideo.tags.length > 0) {
          const tagStatsMap = new Map(
            state.tagStats.map(stat => [stat.tagName, { ...stat }])
          )

          // Add new tags
          newVideo.tags.forEach(tagName => {
            const existingStat = tagStatsMap.get(tagName)
            if (existingStat) {
              existingStat.count += 1
            } else {
              tagStatsMap.set(tagName, { tagName, count: 1 })
            }
          })

          // Update state with new tag stats
          state.tagStats = Array.from(tagStatsMap.values())
        }
      } else {
        // Video already exists, update it instead of creating duplicate
        const oldVideo = state.videos[existingIndex]
        state.videos[existingIndex] = newVideo

        // Update tag stats if tags changed
        const oldTags = oldVideo.tags || []
        const newTags = newVideo.tags || []

        if (
          JSON.stringify([...oldTags].sort()) !==
          JSON.stringify([...newTags].sort())
        ) {
          const tagStatsMap = new Map(
            state.tagStats.map(stat => [stat.tagName, { ...stat }])
          )

          // Remove old tags
          oldTags.forEach(tagName => {
            const existingStat = tagStatsMap.get(tagName)
            if (existingStat) {
              existingStat.count = Math.max(0, existingStat.count - 1)
              if (existingStat.count === 0) {
                tagStatsMap.delete(tagName)
              }
            }
          })

          // Add new tags
          newTags.forEach(tagName => {
            const existingStat = tagStatsMap.get(tagName)
            if (existingStat) {
              existingStat.count += 1
            } else {
              tagStatsMap.set(tagName, { tagName, count: 1 })
            }
          })

          // Update state with new tag stats
          state.tagStats = Array.from(tagStatsMap.values())
        }
      }
    },
    updateVideo: (
      state,
      action: PayloadAction<{
        id: number
        updates: Partial<ResourceManifest<VideoConfig>>
      }>
    ) => {
      const { id, updates } = action.payload
      const index = state.videos.findIndex(video => video.id === id)
      if (index !== -1) {
        state.videos[index] = { ...state.videos[index], ...updates }
      }
    },
    removeVideo: (state, action: PayloadAction<number>) => {
      const videoId = action.payload
      const videoToRemove = state.videos.find(video => video.id === videoId)

      // Remove the video
      state.videos = state.videos.filter(video => video.id !== videoId)

      // Update tag stats locally if the removed video had tags
      if (
        videoToRemove &&
        videoToRemove.tags &&
        videoToRemove.tags.length > 0
      ) {
        const tagStatsMap = new Map(
          state.tagStats.map(stat => [stat.tagName, { ...stat }])
        )

        // Remove tags from the deleted video
        videoToRemove.tags.forEach(tagName => {
          const existingStat = tagStatsMap.get(tagName)
          if (existingStat) {
            existingStat.count = Math.max(0, existingStat.count - 1)
            if (existingStat.count === 0) {
              tagStatsMap.delete(tagName)
            }
          }
        })

        // Update state with new tag stats
        state.tagStats = Array.from(tagStatsMap.values())
      }
    },

    // Download job actions
    addDownloadJob: (state, action: PayloadAction<DownloadJob>) => {
      state.downloadJobs.push(action.payload)
    },
    removeDownloadJob: (state, action: PayloadAction<string>) => {
      state.downloadJobs = state.downloadJobs.filter(
        job => job.jobId !== action.payload
      )
    },
    updateDownloadJob: (
      state,
      action: PayloadAction<{
        jobId: string
        status: string
        errorMessage?: string
      }>
    ) => {
      const { jobId, status, errorMessage } = action.payload
      const jobIndex = state.downloadJobs.findIndex(job => job.jobId === jobId)
      if (jobIndex !== -1) {
        state.downloadJobs[jobIndex] = {
          ...state.downloadJobs[jobIndex],
          status: status as any,
          errorMessage
        }
      }
    },
    clearCompletedDownloads: state => {
      // Keep only downloads that don't have corresponding completed videos
      // Note: jobId relationship may need to be handled differently in new architecture
      // For now, we'll keep all download jobs until the relationship is clarified
      const completedJobIds = state.videos
        .map(video => (video.config as VideoConfig)?.sourceUrl)
        .filter(Boolean)
      state.downloadJobs = state.downloadJobs.filter(
        job => !completedJobIds.includes(job.videoUrl)
      )
    },

    // Tag stats actions
    setTagsLoading: (state, action: PayloadAction<boolean>) => {
      state.tagsLoading = action.payload
    },
    setTagStats: (state, action: PayloadAction<TagStatsManifest[]>) => {
      state.tagStats = action.payload
      state.tagStatsInitialized = true
    },
    updateTagStatsFromVideoChange: (
      state,
      action: PayloadAction<{
        oldTags?: string[]
        newTags?: string[]
      }>
    ) => {
      const { oldTags = [], newTags = [] } = action.payload

      // Create a map of current tag stats for easy lookup
      const tagStatsMap = new Map(
        state.tagStats.map(stat => [stat.tagName, { ...stat }])
      )

      // Remove old tags
      oldTags.forEach(tagName => {
        const existingStat = tagStatsMap.get(tagName)
        if (existingStat) {
          existingStat.count = Math.max(0, existingStat.count - 1)
          if (existingStat.count === 0) {
            tagStatsMap.delete(tagName)
          }
        }
      })

      // Add new tags
      newTags.forEach(tagName => {
        const existingStat = tagStatsMap.get(tagName)
        if (existingStat) {
          existingStat.count += 1
        } else {
          tagStatsMap.set(tagName, { tagName, count: 1 })
        }
      })

      // Update state with new tag stats
      state.tagStats = Array.from(tagStatsMap.values())
    },

    // Error handling
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearError: state => {
      state.error = null
    },

    // Reset state
    resetVideoState: _state => {
      return initialState
    }
  }
})

export const {
  setLoading,
  setVideos,
  addVideo,
  updateVideo,
  removeVideo,
  addDownloadJob,
  removeDownloadJob,
  updateDownloadJob,
  clearCompletedDownloads,
  setTagsLoading,
  setTagStats,
  updateTagStatsFromVideoChange,
  setError,
  clearError,
  resetVideoState
} = videoSlice.actions

export default videoSlice.reducer
