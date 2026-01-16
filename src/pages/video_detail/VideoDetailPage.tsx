import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom/dist'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Breadcrumbs,
  Link,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material'
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Share as ShareIcon
} from '@mui/icons-material'
import { VideoPlayer } from 'components'
import { useVideoApi } from '../../hooks/useVideoApi'
import { ResourceManifest, VideoConfig } from '@fretstop/types'
import { VideoEditDialog } from '../../components/video/VideoEditDialog'
import { API } from 'aws-amplify'

export const VideoDetailPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>()
  const navigate = useNavigate()

  const [video, setVideo] = useState<ResourceManifest<VideoConfig> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)

  const { deleteVideoResource } = useVideoApi()

  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId) {
        setError('Video ID is required')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Temporarily use the old endpoint to test
        const response = await API.get(
          'fretstop',
          `/api/resources/${videoId}`,
          {}
        )

        // Use the response as-is (old format)
        setVideo(response)
      } catch (err: any) {
        console.error('Failed to fetch video:', err)
        setError(err.message || 'Failed to load video')
      } finally {
        setLoading(false)
      }
    }

    fetchVideo()
  }, [videoId])

  const handleBack = () => {
    navigate('/videos')
  }

  const handleEdit = () => {
    setEditDialogOpen(true)
  }

  const handleEditSuccess = (updatedVideo: ResourceManifest<VideoConfig>) => {
    setVideo(updatedVideo)
    setEditDialogOpen(false)
  }

  const handleDelete = async () => {
    if (
      !video ||
      !confirm(
        'Are you sure you want to delete this video? This action cannot be undone.'
      )
    ) {
      return
    }

    try {
      await deleteVideoResource(video.id)
      navigate('/videos')
    } catch (err: any) {
      console.error('Failed to delete video:', err)
      alert('Failed to delete video: ' + (err.message || 'Unknown error'))
    }
  }

  const handleShare = async () => {
    try {
      await navigator.share({
        title: video?.name || 'Video',
        text: video?.description || '',
        url: window.location.href
      })
    } catch (err) {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href)
      alert('Video URL copied to clipboard!')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress />
        <Typography variant='body1'>Loading video...</Typography>
      </Box>
    )
  }

  if (error || !video) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity='error' sx={{ mb: 2 }}>
          {error || 'Video not found'}
        </Alert>
        <Button startIcon={<BackIcon />} onClick={handleBack}>
          Back to Videos
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header with breadcrumbs and actions */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Breadcrumbs>
          <Link
            component='button'
            variant='body1'
            onClick={handleBack}
            sx={{ textDecoration: 'none' }}
          >
            Videos
          </Link>
          <Typography variant='body1' color='text.primary'>
            {video.name}
          </Typography>
        </Breadcrumbs>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={handleShare} title='Share'>
            <ShareIcon />
          </IconButton>
          <IconButton onClick={handleEdit} title='Edit'>
            <EditIcon />
          </IconButton>
          <IconButton onClick={handleDelete} title='Delete' color='error'>
            <DeleteIcon />
          </IconButton>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3
        }}
      >
        {/* Main video player */}
        <Box sx={{ flex: 1 }}>
          <Card>
            <Box sx={{ p: 2 }}>
              <VideoPlayer videoId={null} videoResource={video} />
            </Box>
          </Card>
        </Box>

        {/* Video information sidebar */}
        <Box sx={{ width: { xs: '100%', md: 350 } }}>
          <Card>
            <CardContent>
              <Typography variant='h5' gutterBottom>
                {video.name}
              </Typography>

              {video.description && (
                <>
                  <Typography variant='body2' color='text.secondary' paragraph>
                    {video.description}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                </>
              )}

              {/* Metadata */}
              <Box sx={{ mb: 2 }}>
                <Typography variant='subtitle2' gutterBottom>
                  Details
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ mb: 1 }}
                >
                  <strong>Created:</strong> {formatDate(video.createdAt)}
                </Typography>
                {(video.config as VideoConfig)?.s3Key && (
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    sx={{ mb: 1 }}
                  >
                    <strong>Source:</strong>{' '}
                    {(video.config as VideoConfig).s3Key!.includes('videos/')
                      ? 'Downloaded'
                      : 'Uploaded'}
                  </Typography>
                )}
              </Box>

              {/* Tags */}
              {video.tags && video.tags.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box>
                    <Typography variant='subtitle2' gutterBottom>
                      Tags
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {video.tags.map(tag => (
                        <Chip
                          key={tag}
                          label={tag}
                          size='small'
                          variant='outlined'
                          onClick={() => {
                            // Navigate back to videos page with this tag selected
                            navigate(`/videos?tag=${encodeURIComponent(tag)}`)
                          }}
                          sx={{ cursor: 'pointer' }}
                        />
                      ))}
                    </Box>
                  </Box>
                </>
              )}

              {/* Actions */}
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant='outlined'
                  fullWidth
                  startIcon={<EditIcon />}
                  onClick={handleEdit}
                >
                  Edit Video
                </Button>
                <Button
                  variant='outlined'
                  color='error'
                  fullWidth
                  startIcon={<DeleteIcon />}
                  onClick={handleDelete}
                >
                  Delete Video
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Technical details */}
          {video.config && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant='subtitle2' gutterBottom>
                  Technical Details
                </Typography>
                {(video.config as VideoConfig)?.thumbnailUrl && (
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    display='block'
                  >
                    Has thumbnail: Yes
                  </Typography>
                )}
                {(video.config as VideoConfig)?.s3Key && (
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    display='block'
                  >
                    Storage: AWS S3
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>

      {/* Edit Dialog */}
      <VideoEditDialog
        open={editDialogOpen}
        video={video}
        onClose={() => setEditDialogOpen(false)}
        onSuccess={handleEditSuccess}
      />
    </Box>
  )
}
