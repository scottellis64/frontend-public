import { memo } from 'react'
import {
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Typography
} from '@mui/material'
import { ResourceManifest } from '@fretstop/types'

interface AudioListProps {
  onSelectAudio: (audioId: number) => void
  selectedAudioId?: number | null
  audioFiles: ResourceManifest<any>[]
  loading: boolean
  error: string | null
}

export const AudioList = memo(
  ({
    onSelectAudio,
    selectedAudioId,
    audioFiles,
    loading,
    error
  }: AudioListProps) => {
    if (loading) {
      return (
        <div
          style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}
        >
          <CircularProgress />
        </div>
      )
    }

    if (error) {
      return (
        <Typography color='error' style={{ padding: '20px' }}>
          {error}
        </Typography>
      )
    }

    return (
      <List>
        {audioFiles.map((audio: ResourceManifest<any>) => {
          const isSelected = selectedAudioId === audio.id
          return (
            <ListItem
              key={audio.id}
              component='button'
              onClick={() => onSelectAudio(audio.id)}
              sx={{
                backgroundColor: isSelected ? 'primary.light' : 'transparent',
                color: isSelected ? 'primary.contrastText' : 'inherit',
                '&:hover': {
                  backgroundColor: isSelected ? 'primary.main' : 'action.hover'
                }
              }}
            >
              <ListItemText
                primary={audio.name}
                secondary={audio.description || 'Audio file'}
              />
            </ListItem>
          )
        })}
      </List>
    )
  }
)
