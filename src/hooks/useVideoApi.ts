import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { API } from 'aws-amplify'
import {
  AppDispatch,
  RootState,
  fetchVideos as fetchVideosThunk,
  fetchVideoTagStats as fetchVideoTagStatsThunk,
  deleteVideo as deleteVideoThunk,
  clearVideoError,
  addVideo,
  updateVideo,
  updateTagStatsFromVideoChange,
  addDownloadJob
} from 'store'

import { VideoState, BaseApiHookState } from 'types'
import {
  ResourceManifest,
  TagStatsManifest,
  VideoConfig
} from '@fretstop/types'

export interface VideoDownloadOptions {
  extractAudio?: boolean
  title?: string
  description?: string
  tags?: string[]
}

export interface SubmitVideoDownloadParams {
  videoUrl: string
  options?: VideoDownloadOptions
}

export type SubmitVideoDownloadOperation = (
  params: SubmitVideoDownloadParams
) => Promise<{ jobId: string }>
export type ConvertVideoOperation = (
  file: File,
  format: string
) => Promise<Blob>
export type AddVideoResourceOperation = (
  videoResource: ResourceManifest<VideoConfig>
) => void
export type UpdateVideoResourceOperation = (
  resourceId: number,
  updates: Partial<ResourceManifest<VideoConfig>>
) => Promise<void>
export type DeleteVideoResourceOperation = (resourceId: number) => Promise<void>
export type FetchVideoTagStatsOperation = () => Promise<TagStatsManifest[]>
export type ClearErrorOperation = () => void
export type FetchVideosOperation = () => Promise<
  ResourceManifest<VideoConfig>[]
>

export interface UseVideoApiReturn extends BaseApiHookState {
  // State
  videos: ResourceManifest<VideoConfig>[]

  // Operations
  fetchVideos: FetchVideosOperation
  submitVideoDownload: SubmitVideoDownloadOperation
  convertVideo: ConvertVideoOperation
  addVideoResource: AddVideoResourceOperation
  updateVideoResource: UpdateVideoResourceOperation
  deleteVideoResource: DeleteVideoResourceOperation
  fetchVideoTagStats: FetchVideoTagStatsOperation

  // Utility functions
  clearError: ClearErrorOperation
}

export const useVideoApi = (): UseVideoApiReturn => {
  const dispatch = useDispatch<AppDispatch>()
  const videoState = useSelector(
    (state: RootState) => state.video
  ) as VideoState
  const { videos, loading, error } = videoState

  const clearErrorAction = useCallback(() => {
    dispatch(clearVideoError())
  }, [dispatch])

  const addVideoResource = useCallback(
    (videoResource: ResourceManifest<VideoConfig>) => {
      dispatch(addVideo(videoResource))
    },
    [dispatch]
  )

  const fetchVideos = useCallback(async (): Promise<
    ResourceManifest<VideoConfig>[]
  > => {
    const result = await dispatch(fetchVideosThunk())
    return result.payload as ResourceManifest<VideoConfig>[]
  }, [dispatch])

  const fetchVideoTagStats = useCallback(async (): Promise<
    TagStatsManifest[]
  > => {
    const result = await dispatch(fetchVideoTagStatsThunk())
    return result.payload as TagStatsManifest[]
  }, [dispatch])

  const submitVideoDownload: SubmitVideoDownloadOperation = useCallback(
    async (params: SubmitVideoDownloadParams): Promise<{ jobId: string }> => {
      const { videoUrl, options } = params
      try {
        // Generate a unique resource ID for the video (this will be the S3 key)
        const resourceId = `videos/${Date.now()}-${Math.random().toString(36).substr(2, 9)}-video.mp4`

        const parameters: any = { videoUrl }

        if (options) {
          if (options.extractAudio !== undefined) {
            parameters.extractAudio = options.extractAudio
          }
          if (options.title) {
            parameters.title = options.title
          }
          if (options.description) {
            parameters.description = options.description
          }
          if (options.tags && options.tags.length > 0) {
            parameters.tags = options.tags
          }
        }

        const body = {
          operation: 'download-video',
          resourceId,
          parameters
        }

        const response = await API.post(
          'fretstop',
          '/api/tasks/process-media',
          {
            body
          }
        )

        if (!response.jobId) {
          throw new Error('Invalid response from server - no job ID received')
        }

        // Track the download job
        dispatch(
          addDownloadJob({
            jobId: response.jobId,
            title: options?.title,
            videoUrl,
            submitTime: new Date().toISOString()
          })
        )

        return { jobId: response.jobId }
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          'Failed to submit video for download'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  const convertVideo = useCallback(
    async (_file: File, _format: string): Promise<Blob> => {
      // Implementation for video conversion
      throw new Error('Video conversion not implemented yet')
    },
    []
  )

  const updateVideoResource = useCallback(
    async (
      resourceId: number,
      updates: Partial<ResourceManifest<VideoConfig>>
    ) => {
      try {
        // Get current video to compare old and new tags
        const currentVideo = videoState.videos.find(v => v.id === resourceId)
        const oldTags = currentVideo?.tags || []
        const newTags = updates.tags || oldTags

        // Remove the id field from updates since it shouldn't be updated
        const { id, ...updateData } = updates

        await API.put('fretstop', '/api/resources', {
          body: {
            resourceUpdate: {
              id: resourceId,
              ...updateData
            }
          }
        })

        // Update video in Redux store
        dispatch(
          updateVideo({
            id: resourceId,
            updates: updates
          })
        )

        // Update tag stats locally if tags changed
        if (
          JSON.stringify([...oldTags].sort()) !==
          JSON.stringify([...newTags].sort())
        ) {
          dispatch(
            updateTagStatsFromVideoChange({
              oldTags,
              newTags
            })
          )
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to update video'
        throw new Error(errorMessage)
      }
    },
    [dispatch, videoState.videos]
  )

  const deleteVideoResource = useCallback(
    async (resourceId: number) => {
      await dispatch(deleteVideoThunk(resourceId))
    },
    [dispatch]
  )

  return {
    videos,
    loading,
    error,
    fetchVideos,
    submitVideoDownload,
    convertVideo,
    addVideoResource,
    updateVideoResource,
    deleteVideoResource,
    fetchVideoTagStats,
    clearError: clearErrorAction
  }
}
