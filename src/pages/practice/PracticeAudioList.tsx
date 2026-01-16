import { FC } from 'react'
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
import { useAudioApi } from 'hooks'
import { ResourceManifest } from '@fretstop/types'

interface PracticeAudioListProps {
  onSelectAudio: (audioId: number) => void
}

export const PracticeAudioList: FC<PracticeAudioListProps> = ({
  onSelectAudio
}) => {
  const { resources: audioFiles, loading, error } = useAudioApi()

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
          <Typography variant='body1'>Loading audio files...</Typography>
        </Box>
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
        <Alert severity='error'>Error loading audio files: {error}</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant='h4' component='h1' gutterBottom>
          Available Audio Files
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {audioFiles.length} audio file{audioFiles.length !== 1 ? 's' : ''}{' '}
          available
        </Typography>
      </Box>

      {/* Audio List */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <List>
            {audioFiles.map((audioFile: ResourceManifest, index: number) => (
              <ListItem key={audioFile.id} disablePadding>
                <ListItemButton
                  onClick={() => onSelectAudio(audioFile.id)}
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
                      primary={audioFile.name}
                      secondary={audioFile.description}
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
                {index < audioFiles.length - 1 && (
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
