/**
 * EmptySectionContent Component
 *
 * A pure component that displays options for adding content to an empty section.
 * Provides video and audio selection with thumbnail previews for videos.
 *
 * Features:
 * - Video selection with thumbnail grid for videos without parent resources
 * - Audio selection from available audio resources
 * - Responsive design with material-ui components
 *
 * Usage:
 * <EmptySectionContent
 *   videos={videos}
 *   videosLoading={false}
 *   videosError={null}
 *   audioResources={audioResources}
 *   audioLoading={false}
 *   audioError={null}
 *   onVideoSelect={handleVideoSelect}
 *   onAudioSelect={handleAudioSelect}
 * />
 */

import React, { useState, useMemo, useCallback } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Grid,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Chip
} from '@mui/material'

import {
  VideoLibrary as VideoIcon,
  AudioFile as AudioIcon,
  Add as AddIcon
} from '@mui/icons-material'

import {
  AudioConfig,
  ResourceTypeName,
  VideoConfig,
  ResourceManifest
} from '@fretstop/types'

export interface EmptySectionContentProps {
  /** Available videos to display */
  videos: ResourceManifest<VideoConfig>[] | null
  /** Loading state for videos */
  videosLoading: boolean
  /** Error message for videos */
  videosError: string | null
  /** Available audio resources to display */
  audioResources: ResourceManifest<AudioConfig>[] | null
  /** Loading state for audio */
  audioLoading: boolean
  /** Error message for audio */
  audioError: string | null
  /** Callback when a video is selected */
  onVideoSelect?: (video: ResourceManifest<VideoConfig>) => void
  /** Callback when an audio resource is selected */
  onAudioSelect?: (audio: ResourceManifest<AudioConfig>) => void
  /** Custom styling */
  sx?: any
}

type ContentTab = 'video' | 'audio'

export const EmptySectionContent: React.FC<EmptySectionContentProps> = ({
  videos,
  videosLoading,
  videosError,
  audioResources,
  audioLoading,
  audioError,
  onVideoSelect,
  onAudioSelect,
  sx
}) => {
  const [selectedTab, setSelectedTab] = useState<ContentTab>('video')

  // Filter videos that don't have a parent resource (available for selection)
  const availableVideos = useMemo(() => {
    // Videos from the video API should already be filtered for the user
    // but we need to filter for videos without parent resources
    // Since the video API doesn't currently support parent filtering,
    // we'll use all videos for now, but this should ideally be filtered server-side
    return videos || []
  }, [videos])

  // Filter for audio resources only
  const availableAudio = useMemo(() => {
    // Filter resources by audio type
    return (audioResources || []).filter(
      resource => resource.resourceType === ResourceTypeName.AUDIO
    )
  }, [audioResources])

  const handleTabChange = useCallback(
    (_event: React.SyntheticEvent, newValue: ContentTab) => {
      setSelectedTab(newValue)
    },
    []
  )

  const handleVideoSelect = useCallback(
    (video: ResourceManifest<VideoConfig>) => {
      onVideoSelect?.(video)
    },
    [onVideoSelect]
  )

  const handleAudioSelect = useCallback(
    (audio: any) => {
      onAudioSelect?.(audio)
    },
    [onAudioSelect]
  )

  const renderVideoGrid = () => {
    if (videosLoading) {
      return (
        <Box display='flex' justifyContent='center' p={3}>
          <CircularProgress />
        </Box>
      )
    }

    if (videosError) {
      return (
        <Alert severity='error' sx={{ m: 2 }}>
          Failed to load videos: {videosError}
        </Alert>
      )
    }

    if (availableVideos.length === 0) {
      return (
        <Box textAlign='center' p={3}>
          <Typography variant='body2' color='text.secondary' gutterBottom>
            No videos available without parent resources
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            Upload videos to add them to this section
          </Typography>
        </Box>
      )
    }

    return (
      <Grid container spacing={2} sx={{ p: 2 }}>
        {availableVideos.map(video => (
          <Grid item xs={12} sm={6} md={4} key={video.id}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 4
                }
              }}
              onClick={() => handleVideoSelect(video)}
            >
              <CardMedia
                component='img'
                height='140'
                image={
                  video.config?.thumbnailUrl ||
                  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjE0MCIgdmlld0JveD0iMCAwIDMwMCAxNDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMTQwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xMjAgODBMMTYwIDYwVjEwMEwxMjAgODBaIiBmaWxsPSIjOTk5Ii8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMiI+VmlkZW8gVGh1bWJuYWlsPC90ZXh0Pgo8L3N2Zz4K'
                }
                alt={video.name}
                sx={{
                  objectFit: 'cover',
                  backgroundColor: 'grey.200'
                }}
              />
              <CardContent sx={{ pb: 1 }}>
                <Typography variant='subtitle2' noWrap title={video.name}>
                  {video.name}
                </Typography>
                {video.description && (
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {video.description}
                  </Typography>
                )}
                {video.tags && video.tags.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    {video.tags.slice(0, 2).map((tag, index) => (
                      <Chip
                        key={index}
                        label={tag}
                        size='small'
                        variant='outlined'
                        sx={{ mr: 0.5, fontSize: '0.7rem' }}
                      />
                    ))}
                    {video.tags.length > 2 && (
                      <Chip
                        label={`+${video.tags.length - 2}`}
                        size='small'
                        variant='outlined'
                        sx={{ fontSize: '0.7rem' }}
                      />
                    )}
                  </Box>
                )}
              </CardContent>
              <CardActions sx={{ pt: 0 }}>
                <Button size='small' startIcon={<AddIcon />}>
                  Add to Section
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    )
  }

  const renderAudioList = () => {
    if (audioLoading) {
      return (
        <Box display='flex' justifyContent='center' p={3}>
          <CircularProgress />
        </Box>
      )
    }

    if (audioError) {
      return (
        <Alert severity='error' sx={{ m: 2 }}>
          Failed to load audio resources: {audioError}
        </Alert>
      )
    }

    if (availableAudio.length === 0) {
      return (
        <Box textAlign='center' p={3}>
          <Typography variant='body2' color='text.secondary' gutterBottom>
            No audio resources available
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            Upload audio files to add them to this section
          </Typography>
        </Box>
      )
    }

    return (
      <Box sx={{ p: 2 }}>
        {availableAudio.map(audio => (
          <Card
            key={audio.id}
            sx={{
              mb: 2,
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'translateY(-1px)',
                boxShadow: 2
              }
            }}
            onClick={() => handleAudioSelect(audio)}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', py: 2 }}>
              <AudioIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Box sx={{ flex: 1 }}>
                <Typography variant='subtitle2'>
                  {audio.name || 'Untitled Audio'}
                </Typography>
                {audio.description && (
                  <Typography variant='caption' color='text.secondary'>
                    {audio.description}
                  </Typography>
                )}
              </Box>
              <Button size='small' startIcon={<AddIcon />}>
                Add to Section
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        textAlign: 'center',
        gap: 2,
        p: 3,
        ...sx
      }}
    >
      <Typography variant='h6' color='text.secondary' gutterBottom>
        No Section Content
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        Add video or audio content to this section
      </Typography>

      {/* Content Type Tabs */}
      <Box sx={{ width: '100%', maxWidth: 600 }}>
        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          centered
          sx={{ mb: 2 }}
        >
          <Tab
            label='Videos'
            value='video'
            icon={<VideoIcon />}
            iconPosition='start'
          />
          <Tab
            label='Audio'
            value='audio'
            icon={<AudioIcon />}
            iconPosition='start'
          />
        </Tabs>

        {/* Content based on selected tab */}
        <Box sx={{ minHeight: 300, maxHeight: 500, overflow: 'auto' }}>
          {selectedTab === 'video' && renderVideoGrid()}
          {selectedTab === 'audio' && renderAudioList()}
        </Box>
      </Box>
    </Box>
  )
}
