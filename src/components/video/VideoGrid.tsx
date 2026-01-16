import React from 'react'
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Chip,
  Box,
  Button,
  Tooltip
} from '@mui/material'
import {
  PlayArrow as PlayIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  VideoLibrary as VideoIcon
} from '@mui/icons-material'
import { ResourceManifest, VideoConfig } from '@fretstop/types'

interface VideoGridProps {
  videos: ResourceManifest<VideoConfig>[]
  onWatch: (video: ResourceManifest<VideoConfig>) => void
  onEdit: (video: ResourceManifest<VideoConfig>) => void
  onDelete: (video: ResourceManifest<VideoConfig>) => void
  loading?: boolean
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  videos,
  onWatch,
  onEdit,
  onDelete,
  loading = false
}) => {
  if (loading && videos.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <Typography variant='body1'>Loading videos...</Typography>
      </Box>
    )
  }

  if (videos.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 8,
          textAlign: 'center'
        }}
      >
        <VideoIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant='h6' color='text.secondary' gutterBottom>
          No videos found
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          Upload your first video to get started!
        </Typography>
      </Box>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <Grid container spacing={3}>
      {videos.map(video => (
        <Grid item xs={12} sm={6} md={4} lg={3} key={video.id}>
          <Card
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              transition:
                'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}
          >
            {/* Thumbnail */}
            <Box sx={{ position: 'relative' }}>
              <CardMedia
                component='div'
                sx={{
                  height: 180,
                  backgroundImage: video.config?.thumbnailUrl
                    ? `url(${video.config.thumbnailUrl})`
                    : 'linear-gradient(45deg, #f0f0f0, #e0e0e0)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                onClick={() => onWatch(video)}
              >
                {!video.config?.thumbnailUrl && (
                  <VideoIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                )}
                {/* Play button overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    borderRadius: '50%',
                    width: 64,
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s ease-in-out',
                    '&:hover': {
                      opacity: 1
                    }
                  }}
                >
                  <PlayIcon sx={{ fontSize: 32, color: 'white', ml: 0.5 }} />
                </Box>
              </CardMedia>

              {/* Action buttons in top right */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  display: 'flex',
                  gap: 1
                }}
              >
                <Tooltip title='Edit'>
                  <IconButton
                    size='small'
                    onClick={e => {
                      e.stopPropagation()
                      onEdit(video)
                    }}
                    sx={{
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 1)'
                      }
                    }}
                  >
                    <EditIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
                <Tooltip title='Delete'>
                  <IconButton
                    size='small'
                    onClick={e => {
                      e.stopPropagation()
                      onDelete(video)
                    }}
                    sx={{
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      color: 'error.main',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 1)'
                      }
                    }}
                  >
                    <DeleteIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Content */}
            <CardContent sx={{ flexGrow: 1, pb: 1 }}>
              <Typography
                variant='h6'
                component='h3'
                gutterBottom
                sx={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical'
                }}
              >
                {video.name}
              </Typography>

              {video.description && (
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    mb: 1
                  }}
                >
                  {video.description}
                </Typography>
              )}

              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ display: 'block', mb: 1 }}
              >
                {formatDate(video.createdAt)}
              </Typography>

              {/* Tags */}
              {video.tags && video.tags.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {video.tags.slice(0, 3).map((tag: string) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size='small'
                      variant='outlined'
                      sx={{ fontSize: '0.7rem', height: 20 }}
                    />
                  ))}
                  {video.tags.length > 3 && (
                    <Chip
                      label={`+${video.tags.length - 3}`}
                      size='small'
                      variant='outlined'
                      sx={{ fontSize: '0.7rem', height: 20 }}
                    />
                  )}
                </Box>
              )}
            </CardContent>

            {/* Actions */}
            <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
              <Button
                fullWidth
                variant='contained'
                startIcon={<PlayIcon />}
                onClick={() => onWatch(video)}
                size='small'
              >
                Watch
              </Button>
            </CardActions>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}
