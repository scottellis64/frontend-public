import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Box,
  Typography,
  Button,
  Fab,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Snackbar
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { useNavigate, useSearchParams } from 'react-router-dom/dist'
import { useSelector } from 'react-redux'
import { useVideoApi, useWebSocket } from 'hooks'
import { ResourceManifest, VideoConfig } from '@fretstop/types'
import {
  DownloadProgress,
  TagPillBar,
  VideoGrid,
  VideoUploadDialog,
  VideoEditDialog
} from 'components'
import { RootState } from 'store'

export const VideoPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // Get tag stats from Redux state instead of local state
  const tagStats = useSelector((state: RootState) => state.video.tagStats)
  const tagsLoading = useSelector((state: RootState) => state.video.tagsLoading)

  // Video API state (will be updated to use Redux internally)
  const {
    videos,
    loading,
    error: apiError,
    fetchVideos,
    fetchVideoTagStats,
    deleteVideoResource,
    clearError
  } = useVideoApi()

  // WebSocket connection state
  const [_wsConnected, setWsConnected] = useState(false)
  const [_wsConnecting, setWsConnecting] = useState(true)

  // Stable WebSocket callbacks to prevent connection cycling
  const handleJobUpdate = useCallback(
    (job: any, videoResource: ResourceManifest<VideoConfig>) => {
      console.log('Video download completed:', job, videoResource)
      setSnackbarMessage(`Video "${videoResource.name}" is ready!`)
      setSnackbarOpen(true)
      // Video is automatically added to Redux store by the WebSocket hook
      // Tag stats are automatically updated by the addVideo Redux action
    },
    []
  )

  const handleJobFailed = useCallback((job: any) => {
    console.log('Video download failed:', job)
    setSnackbarMessage(
      `Video download failed: ${job.errorMessage || 'Unknown error'}`
    )
    setSnackbarOpen(true)
  }, [])

  const handleWebSocketConnect = useCallback(() => {
    console.log('WebSocket connected - ready for real-time video updates')
    setWsConnected(true)
    setWsConnecting(false)
  }, [])

  const handleWebSocketDisconnect = useCallback(() => {
    console.log('WebSocket disconnected')
    setWsConnected(false)
    setWsConnecting(false)
  }, [])

  const handleWebSocketError = useCallback((error: Event) => {
    console.error('WebSocket error:', error)
    setWsConnecting(false)
  }, [])

  // Memoize WebSocket options to prevent connection cycling
  const webSocketOptions = useMemo(
    () => ({
      onJobUpdate: handleJobUpdate,
      onJobFailed: handleJobFailed,
      onConnect: handleWebSocketConnect,
      onDisconnect: handleWebSocketDisconnect,
      onError: handleWebSocketError
    }),
    [
      handleJobUpdate,
      handleJobFailed,
      handleWebSocketConnect,
      handleWebSocketDisconnect,
      handleWebSocketError
    ]
  )

  // WebSocket connection for real-time updates
  const { isConnected } = useWebSocket(webSocketOptions)

  // Update connection state when WebSocket status changes
  useEffect(() => {
    setWsConnected(isConnected)
  }, [isConnected])

  // UI state
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingVideo, setEditingVideo] =
    useState<ResourceManifest<VideoConfig> | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingVideo, setDeletingVideo] =
    useState<ResourceManifest<VideoConfig> | null>(null)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')

  // Initialize from URL params
  useEffect(() => {
    const tagParam = searchParams.get('tag')
    if (tagParam && !selectedTags.includes(tagParam)) {
      setSelectedTags([tagParam])
    }
  }, [searchParams, selectedTags])

  // Load videos and tag stats only when needed (not on every page visit)
  useEffect(
    () => {
      const loadData = async () => {
        try {
          const promises = []

          // Only fetch videos if we haven't initialized the video state yet
          // This prevents continuous polling and correctly handles users with zero videos
          if (videos.length === 0 && !loading) {
            console.log('Loading initial videos - video state not initialized')
            promises.push(fetchVideos())
          }

          // Load tag stats on first visit only
          if (tagStats.length === 0) {
            console.log('Loading initial tag stats')
            promises.push(fetchVideoTagStats())
          }

          if (promises.length > 0) {
            await Promise.all(promises)
          } else {
            console.log('Skipping data load - already initialized')
          }
        } catch (err) {
          console.error('Failed to load initial data:', err)
        }
      }

      loadData()
    },
    [
      // Removed videos.length, loading, and tagStats.length to prevent infinite loops
      // fetchVideos and fetchVideoTagStats are stable functions so they don't need to be in deps
    ]
  )

  // Filter videos based on selected tags
  const filteredVideos = useMemo(() => {
    if (selectedTags.length === 0) return videos

    return videos.filter(video => {
      if (!video.tags || video.tags.length === 0) return false
      return selectedTags.every(tag => video.tags!.includes(tag))
    })
  }, [videos, selectedTags])

  const handleTagToggle = useCallback(
    (tagName: string) => {
      setSelectedTags(prev => {
        const newTags = prev.includes(tagName)
          ? prev.filter(t => t !== tagName)
          : [...prev, tagName]

        // Update URL params
        if (newTags.length === 1) {
          setSearchParams({ tag: newTags[0] })
        } else if (newTags.length === 0) {
          setSearchParams({})
        } else {
          // Multiple tags - could use comma-separated or remove URL sync for simplicity
          setSearchParams({})
        }

        return newTags
      })
    },
    [setSearchParams]
  )

  const handleVideoWatch = useCallback(
    (video: ResourceManifest<VideoConfig>) => {
      navigate(`/videos/${video.id}`)
    },
    [navigate]
  )

  const handleVideoEdit = useCallback(
    (video: ResourceManifest<VideoConfig>) => {
      setEditingVideo(video)
      setEditDialogOpen(true)
    },
    []
  )

  const handleVideoDelete = useCallback(
    (video: ResourceManifest<VideoConfig>) => {
      setDeletingVideo(video)
      setDeleteDialogOpen(true)
    },
    []
  )

  const handleEditSuccess = useCallback(
    (_updatedVideo: ResourceManifest<VideoConfig>) => {
      setSnackbarMessage('Video updated successfully!')
      setSnackbarOpen(true)
      setEditDialogOpen(false)
      setEditingVideo(null)

      // No need to refresh data - updates are handled locally by Redux actions
    },
    []
  )

  const handleUploadSuccess = useCallback(
    (data: any) => {
      // Check if this is a download job (has jobId) or a direct upload
      if (data.jobId) {
        // This is a download job
        const title = data.title || 'Video'
        setSnackbarMessage(
          `Download job for "${title}" has been submitted. It will appear in your library when complete.`
        )
      } else {
        // This is a direct file upload
        setSnackbarMessage('Video uploaded successfully!')
        // Refresh both videos and tag stats for direct uploads
        fetchVideos()
        fetchVideoTagStats()
      }

      setSnackbarOpen(true)
      setUploadDialogOpen(false)
    },
    [fetchVideos, fetchVideoTagStats]
  )

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingVideo) return

    try {
      await deleteVideoResource(deletingVideo.id)
      setSnackbarMessage('Video deleted successfully!')
      setSnackbarOpen(true)

      // Refresh tag stats since video was deleted
      fetchVideoTagStats()
    } catch (err: any) {
      console.error('Failed to delete video:', err)
      setSnackbarMessage(
        'Failed to delete video: ' + (err.message || 'Unknown error')
      )
      setSnackbarOpen(true)
    } finally {
      setDeleteDialogOpen(false)
      setDeletingVideo(null)
    }
  }, [deletingVideo, deleteVideoResource, fetchVideoTagStats])

  // Show loading state if data is still loading
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress />
        <Typography variant='body1'>Loading resource types...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Typography variant='h4' component='h1'>
              Video Library
            </Typography>
            <DownloadProgress />
          </Box>
          <Typography variant='body1' color='text.secondary'>
            {filteredVideos.length} of {videos.length} video
            {videos.length !== 1 ? 's' : ''}
            {selectedTags.length > 0 && (
              <> • Filtered by: {selectedTags.join(', ')}</>
            )}
          </Typography>
        </Box>

        <Button
          variant='contained'
          size='large'
          startIcon={<AddIcon />}
          onClick={() => setUploadDialogOpen(true)}
        >
          Upload Video
        </Button>
      </Box>

      {/* API Error Display */}
      {apiError && (
        <Alert severity='error' sx={{ mb: 3 }} onClose={() => clearError()}>
          {apiError}
        </Alert>
      )}

      {/* Tag Filter Bar */}
      <TagPillBar
        tagStats={tagStats}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
        loading={tagsLoading}
      />

      {/* Videos Grid */}
      <Box sx={{ mt: 3 }}>
        <VideoGrid
          videos={filteredVideos}
          onWatch={handleVideoWatch}
          onEdit={handleVideoEdit}
          onDelete={handleVideoDelete}
          loading={loading}
        />
      </Box>

      {/* Floating Action Button for Mobile */}
      <Fab
        color='primary'
        aria-label='upload video'
        onClick={() => setUploadDialogOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          display: { xs: 'flex', sm: 'none' }
        }}
      >
        <AddIcon />
      </Fab>

      {/* Upload Dialog */}
      <VideoUploadDialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      {/* Edit Dialog */}
      <VideoEditDialog
        open={editDialogOpen}
        video={editingVideo}
        onClose={() => {
          setEditDialogOpen(false)
          setEditingVideo(null)
        }}
        onSuccess={handleEditSuccess}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle>Delete Video</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete "{deletingVideo?.name}"? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color='error'
            variant='contained'
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </Box>
  )
}
