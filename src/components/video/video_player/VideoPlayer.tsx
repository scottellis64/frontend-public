import React, { useEffect, useRef, useState, useCallback } from 'react'
import { API } from 'aws-amplify'
import { ResourceManifest, VideoConfig } from '@fretstop/types'
import './VideoPlayer.css'

interface VideoPlayerProps {
  videoId: string | null
  videoUrl?: string
  size?: 'small' | 'medium' | 'large' | 'responsive'
  videoResource?: ResourceManifest<VideoConfig>
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoId,
  videoUrl,
  size = 'responsive',
  videoResource
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isRefreshingUrl, setIsRefreshingUrl] = useState(false)
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })
  const [lastFetchedResourceId, setLastFetchedResourceId] = useState<
    number | null
  >(null)
  const lastErrorRefreshRef = useRef<{
    resourceId: number
    timestamp: number
  } | null>(null)

  const refreshVideoUrl = useCallback(
    async (resourceId: number): Promise<string | null> => {
      try {
        // Use the watch-video endpoint to get fresh presigned URLs
        const response = await API.get(
          'fretstop',
          `/api/videos/${resourceId}/watch`,
          {}
        )

        if (response?.videoUrl) {
          return response.videoUrl
        }

        // Fallback to the old endpoint for backward compatibility
        const fallbackResponse = await API.get(
          'fretstop',
          `/api/resources/${resourceId}`,
          {}
        )

        if (
          fallbackResponse?.config?.videoUrl ||
          fallbackResponse?.config?.sourceUrl
        ) {
          return (
            fallbackResponse.config.videoUrl ||
            fallbackResponse.config.sourceUrl
          )
        }

        return null
      } catch (error) {
        console.error('Failed to refresh video URL:', error)
        return null
      }
    },
    []
  )

  // Track container size changes for responsive video sizing
  useEffect(() => {
    if (!containerRef.current) return

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setContainerSize({ width, height })
        console.log('VideoPlayer container resized:', { width, height, size })
      }
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [size])

  const resourceId = videoResource?.id
  const resourceUrl =
    videoResource?.config?.videoUrl || videoResource?.config?.sourceUrl
  const resourceHasS3Key = !!(
    videoResource?.config?.s3Key && videoResource.config.s3Key !== 'null'
  )

  // Debug logging for resource info
  React.useEffect(() => {
    if (videoResource) {
      console.log(`🔍 Video resource ${resourceId} analysis:`, {
        hasConfig: !!videoResource.config,
        s3Key: videoResource.config?.s3Key,
        resourceUrl,
        resourceHasS3Key,
        videoUrl: videoResource.config?.videoUrl,
        sourceUrl: videoResource.config?.sourceUrl
      })
    }
  }, [resourceId, videoResource, resourceUrl, resourceHasS3Key])

  // Effect to manage the video URL based on props
  useEffect(() => {
    let isCancelled = false

    const manageVideoUrl = async () => {
      const urlFromProps = resourceUrl || videoUrl || null

      if (urlFromProps) {
        if (!isCancelled) setCurrentVideoUrl(urlFromProps)
        return
      }

      if (resourceId && resourceHasS3Key) {
        // Only fetch if we haven't already fetched for this resource ID
        if (lastFetchedResourceId !== resourceId) {
          console.log(`🎬 Fetching video URL for resource ${resourceId}`)
          try {
            const freshUrl = await refreshVideoUrl(resourceId)
            if (!isCancelled) {
              setCurrentVideoUrl(freshUrl)
              setLastFetchedResourceId(resourceId)
              console.log(
                `✅ Successfully fetched video URL for resource ${resourceId}`
              )
            }
          } catch (error) {
            console.error('Failed to fetch video URL', error)
            if (!isCancelled) {
              setCurrentVideoUrl(null)
            }
          }
        } else {
          console.log(
            `⏭️ Skipping fetch for resource ${resourceId} - already fetched`
          )
        }
      } else {
        if (!isCancelled) {
          setCurrentVideoUrl(null)
          setLastFetchedResourceId(null)
        }
      }
    }

    manageVideoUrl()

    return () => {
      isCancelled = true
    }
  }, [resourceId, resourceUrl, resourceHasS3Key, videoUrl, refreshVideoUrl])

  // Load video when currentVideoUrl changes
  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement) return

    if (currentVideoUrl) {
      console.log(`🎥 Setting video src to: ${currentVideoUrl}`)
      if (videoElement.src !== currentVideoUrl) {
        videoElement.src = currentVideoUrl
        videoElement.load()
      }
    } else {
      console.log('🚫 Clearing video src')
      if (videoElement.src) {
        videoElement.removeAttribute('src')
        videoElement.load()
      }
    }
  }, [currentVideoUrl])

  const handleVideoError = useCallback(async () => {
    const videoElement = videoRef.current
    const networkState = videoElement?.networkState
    const error = videoElement?.error

    console.log('🔄 Video error detected:', {
      networkState,
      errorCode: error?.code,
      errorMessage: error?.message,
      currentSrc: videoElement?.currentSrc,
      resourceId
    })

    // A 403 from S3 will trigger this error handler.
    // We only refresh if we have a resource to get a new URL for,
    // and we are not already in the middle of a refresh.
    if (!resourceId || isRefreshingUrl) {
      console.log(
        '🚫 Skipping error refresh - no resource ID or already refreshing'
      )
      return
    }

    // Prevent rapid repeated refreshes for the same resource
    const now = Date.now()
    const lastRefresh = lastErrorRefreshRef.current
    if (
      lastRefresh &&
      lastRefresh.resourceId === resourceId &&
      now - lastRefresh.timestamp < 5000
    ) {
      console.log(
        `🚫 Skipping error refresh - recently refreshed resource ${resourceId} (${now - lastRefresh.timestamp}ms ago)`
      )
      return
    }

    console.log('🔄 Attempting to refresh expired video URL...')
    setIsRefreshingUrl(true)
    lastErrorRefreshRef.current = { resourceId, timestamp: now }

    try {
      const newUrl = await refreshVideoUrl(resourceId)
      if (newUrl) {
        console.log('✅ Successfully refreshed video URL')
        setCurrentVideoUrl(newUrl)
        setLastFetchedResourceId(resourceId)
      } else {
        console.error('❌ Failed to get a new video URL from the API.')
      }
    } catch (error) {
      console.error(
        '❌ An exception occurred while refreshing the video URL:',
        error
      )
    } finally {
      setIsRefreshingUrl(false)
    }
  }, [resourceId, isRefreshingUrl, refreshVideoUrl])

  const handleLoadStart = useCallback(() => {
    console.log('Video loading started')
  }, [])

  const handleCanPlay = useCallback(() => {
    console.log('✅ Video can play')
  }, [])

  const handleLoadedData = useCallback(() => {
    console.log('📊 Video loaded data')
  }, [])

  const handleLoadedMetadata = useCallback(() => {
    console.log('📋 Video loaded metadata')
  }, [])

  // Calculate optimal video height based on container size and aspect ratio
  const calculateVideoHeight = useCallback(() => {
    if (containerSize.width === 0) {
      // Fallback to size-based heights when container size is unknown
      switch (size) {
        case 'small':
          return 180
        case 'medium':
          return 250
        case 'large':
          return 400
        default:
          return 300
      }
    }

    // Standard video aspect ratio (16:9)
    const aspectRatio = 16 / 9
    const containerWidth = containerSize.width
    const containerHeight = containerSize.height

    // Calculate height based on width and aspect ratio
    const heightFromWidth = containerWidth / aspectRatio

    // Use the smaller of the two to ensure video fits in container
    if (heightFromWidth <= containerHeight) {
      return heightFromWidth
    } else {
      // If height from width is too tall, use container height
      return containerHeight
    }
  }, [containerSize.width, containerSize.height, size])

  // Determine CSS class based on size
  const getVideoPlayerClass = useCallback(() => {
    switch (size) {
      case 'small':
        return 'video-player video-player-small'
      case 'medium':
        return 'video-player video-player-medium'
      case 'large':
        return 'video-player video-player-large'
      case 'responsive':
      default:
        return 'video-player video-player-responsive'
    }
  }, [size])

  if (!videoId && !videoUrl && !videoResource) {
    return (
      <div className='video-player'>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            color: '#666',
            borderRadius: '8px'
          }}
        >
          Select a video to play
        </div>
      </div>
    )
  }

  // Show loading state when we have a video resource but no URL yet
  if (videoResource && !currentVideoUrl && !isRefreshingUrl) {
    return (
      <div className='video-player'>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            color: '#666',
            borderRadius: '8px'
          }}
        >
          No video URL available. Check console for errors.
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={getVideoPlayerClass()}
      style={{
        // Ensure the video player respects its container size without clipping
        width: '100%',
        height: 'auto',
        maxHeight: '100%',
        minHeight:
          size === 'small' ? '150px' : size === 'medium' ? '200px' : 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {isRefreshingUrl && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(0,0,0,0.8)',
            color: 'white',
            padding: '10px',
            borderRadius: '5px',
            zIndex: 10
          }}
        >
          Refreshing video URL...
        </div>
      )}
      <video
        ref={videoRef}
        controls
        crossOrigin='anonymous'
        style={{
          // Make video responsive to container size without clipping
          width: '100%',
          height: `${calculateVideoHeight()}px`,
          maxHeight: '100%',
          objectFit: 'contain',
          display: 'block',
          borderRadius: '8px'
        }}
        onError={handleVideoError}
        onLoadStart={handleLoadStart}
        onLoadedMetadata={handleLoadedMetadata}
        onLoadedData={handleLoadedData}
        onCanPlay={handleCanPlay}
      >
        Your browser does not support the video tag.
      </video>
      {videoResource && (
        <div
          style={{
            marginTop: '8px',
            fontSize: '14px',
            color: '#666',
            padding: '0 8px 8px 8px'
          }}
        >
          {videoResource.name}
        </div>
      )}
    </div>
  )
}
