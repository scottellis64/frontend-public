/**
 * EmptySectionContentRedux Component
 *
 * Redux-connected wrapper for EmptySectionContent that handles data fetching
 * and state management.
 *
 * Usage:
 * <EmptySectionContentRedux
 *   onVideoSelect={handleVideoSelect}
 *   onAudioSelect={handleAudioSelect}
 * />
 */

import { useEffect } from 'react'
import { useVideoApi, useResources } from 'hooks'
import { AudioConfig, VideoConfig, ResourceManifest } from '@fretstop/types'
import { EmptySectionContent } from './EmptySectionContent'

interface EmptySectionContentReduxProps {
  /** Callback when a video is selected */
  onVideoSelect?: (video: ResourceManifest<VideoConfig>) => void
  /** Callback when an audio resource is selected */
  onAudioSelect?: (audio: ResourceManifest<AudioConfig>) => void
  /** Custom styling */
  sx?: any
}

export function EmptySectionContentRedux({
  onVideoSelect,
  onAudioSelect,
  sx
}: EmptySectionContentReduxProps) {
  const {
    videos,
    loading: videosLoading,
    error: videosError,
    fetchVideos
  } = useVideoApi()

  const {
    resources: audioResources,
    loading: audioLoading,
    error: audioError,
    getResources
  } = useResources()

  // Fetch videos and audio resources on mount
  useEffect(() => {
    fetchVideos()
    // Fetch audio resources by type
    getResources()
  }, [fetchVideos, getResources])

  return (
    <EmptySectionContent
      videos={videos}
      videosLoading={videosLoading}
      videosError={videosError}
      audioResources={
        audioResources as unknown as ResourceManifest<AudioConfig>[]
      }
      audioLoading={audioLoading}
      audioError={audioError}
      onVideoSelect={onVideoSelect}
      onAudioSelect={onAudioSelect}
      sx={sx}
    />
  )
}
