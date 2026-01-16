import React from 'react'
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  CircularProgress,
  Alert,
  Card,
  CardContent
} from '@mui/material'
import { PlayArrow as PlayIcon } from '@mui/icons-material'
import { useVideoApi } from 'hooks'

interface VideoListProps {
  onSelectVideo: (videoId: number) => void
}

export const VideoList: React.FC<VideoListProps> = ({ onSelectVideo }) => {
  const { videos, loading, error } = useVideoApi()

  if (loading) {
    return (
      <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
            flexDirection: 'column',
            gap: 2
          }}
        >
          <CircularProgress />
          <Typography variant='body1'>Loading videos...</Typography>
        </Box>
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
        <Alert severity='error'>Error loading videos: {error}</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant='h4' component='h1' gutterBottom>
          Available Videos
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {videos.length} video{videos.length !== 1 ? 's' : ''} available
        </Typography>
      </Box>

      {/* Video List */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <List>
            {videos.map((video, index) => (
              <ListItem key={video.id} disablePadding>
                <ListItemButton
                  onClick={() => onSelectVideo(video.id)}
                  sx={{
                    py: 2,
                    px: 3,
                    '&:hover': {
                      backgroundColor: 'action.hover'
                    }
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      width: '100%'
                    }}
                  >
                    <PlayIcon color='primary' />
                    <ListItemText
                      primary={video.name}
                      secondary={video.description}
                      primaryTypographyProps={{
                        variant: 'subtitle1',
                        fontWeight: 500
                      }}
                      secondaryTypographyProps={{
                        variant: 'body2',
                        color: 'text.secondary'
                      }}
                    />
                  </Box>
                </ListItemButton>
                {index < videos.length - 1 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 24,
                      right: 24,
                      height: 1,
                      backgroundColor: 'divider'
                    }}
                  />
                )}
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  )
}
