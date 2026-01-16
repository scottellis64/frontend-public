import React, { useState, useCallback, useEffect } from 'react'
import { Box } from '@mui/material'
import { useParams, useNavigate } from 'react-router-dom/dist'
import { useSelector, useDispatch } from 'react-redux'
import { AudioList, AudioPlayer } from 'components'
import { fetchAudioResources } from 'store'
import type { RootState, AppDispatch } from 'store'

export const AudioPage: React.FC = () => {
  const { audioId } = useParams<{ audioId: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0)

  // Get audio state from Redux
  const {
    resources: audioFiles,
    loading,
    error
  } = useSelector((state: RootState) => state.audio)

  // Initialize selected audio ID from URL parameter
  const selectedAudioId = audioId ? parseInt(audioId) : null

  // Fetch audio resources once when component mounts
  useEffect(() => {
    dispatch(fetchAudioResources())
  }, [dispatch])

  // Handle audio selection and update URL
  const handleSelectAudio = useCallback(
    (audioId: number) => {
      navigate(`/audio/${audioId}`, { replace: true })
    },
    [navigate]
  )

  // Handle speed change
  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackSpeed(speed)
  }, [])

  return (
    <Box sx={{ display: 'flex', gap: 2, p: 3 }}>
      <Box sx={{ width: '300px' }}>
        <AudioList
          onSelectAudio={handleSelectAudio}
          selectedAudioId={selectedAudioId}
          audioFiles={audioFiles}
          loading={loading}
          error={error}
        />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ mb: 4 }}>
          <AudioPlayer
            audioId={selectedAudioId}
            speed={playbackSpeed}
            onSpeedChange={handleSpeedChange}
          />
        </Box>
      </Box>
    </Box>
  )
}
