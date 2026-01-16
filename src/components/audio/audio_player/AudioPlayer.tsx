import { useRef, useEffect, useCallback, FC, useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  Box,
  IconButton,
  Slider,
  Typography,
  Button,
  Stack,
  Paper,
  CircularProgress,
  Alert
} from '@mui/material'
import {
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Loop as LoopIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material'
import { AudioVisualizer } from '../audio_visualizer'
import { EditableRegionChip } from './EditableRegionChip'
import { SpeedControl } from './SpeedControl'
import { useAudioService, useResources } from 'hooks'
import { getAudioResourceWithChildren as getAudioResourceWithChildrenThunk } from 'store'
import type { AppDispatch } from 'store'
import { AudioConfig, ResourceManifest } from '@fretstop/types'

interface AudioPlayerProps {
  audioId: number | null
  speed?: number
  onSpeedChange?: (speed: number) => void
  className?: string
}

export const AudioPlayer: FC<AudioPlayerProps> = ({
  audioId,
  speed = 1.0,
  onSpeedChange,
  className
}) => {
  const dispatch = useDispatch<AppDispatch>()
  const { getDownloadUrl, loading, error } = useResources()
  const { state, controls, service, initializeService } = useAudioService({
    audioId: audioId?.toString() || ''
  })

  // Keep stable references to prevent re-triggering effects
  const getDownloadUrlRef = useRef(getDownloadUrl)
  const initializeServiceRef = useRef(initializeService)

  useEffect(() => {
    getDownloadUrlRef.current = getDownloadUrl
    initializeServiceRef.current = initializeService
  }, [getDownloadUrl, initializeService])

  // Use refs to access latest values without triggering re-renders
  const controlsRef = useRef(controls)
  const serviceRef = useRef(service)

  useEffect(() => {
    controlsRef.current = controls
    serviceRef.current = service
  }, [controls, service])

  // Initialize service on mount if audioId is present (for page refresh)
  useEffect(() => {
    if (audioId && !controls) {
      initializeServiceRef.current()
    }
  }, [audioId, !!controls])

  // Track if we've already loaded audio for this audioId to prevent duplicate loads
  const loadedAudioIdRef = useRef<number | null>(null)

  // Fetch audio URL and load it
  useEffect(() => {
    const loadAudio = async () => {
      if (!audioId) {
        return
      }

      const currentService = serviceRef.current
      const currentControls = controlsRef.current

      if (!currentService) {
        return
      }

      // Check if already loaded for this audioId
      if (loadedAudioIdRef.current === audioId && currentControls) {
        return
      }

      // Clear previous track when audio ID changes
      if (
        state?.tracks.has('main') &&
        currentControls &&
        state.tracks.size > 0
      ) {
        currentControls.removeTrack('main')
      }

      // Initialize service if not already done
      if (!currentControls) {
        await initializeServiceRef.current()
        return // This will trigger a re-render and the effect will run again
      }

      try {
        loadedAudioIdRef.current = audioId

        // Step 1: Get audio resource with children using thunk
        const result = await dispatch(
          getAudioResourceWithChildrenThunk(audioId)
        )
        const { resource, children } = result.payload as {
          resource: ResourceManifest<AudioConfig>
          children: ResourceManifest<AudioConfig>[]
        }
        if (!resource) {
          throw new Error('Failed to load audio resource')
        }

        const s3Key = resource.config.s3Key
        if (!s3Key) {
          throw new Error('No S3 key found in audio resource')
        }

        // Step 2: Get download URL
        const downloadUrl = await getDownloadUrlRef.current(s3Key)
        if (!downloadUrl) {
          throw new Error('Failed to get download URL')
        }

        // Step 3: Load and decode audio
        const audioBuffer = await currentService.loadAudio(downloadUrl)
        if (!audioBuffer || audioBuffer.length === 0) {
          throw new Error('Failed to decode audio buffer')
        }

        // Step 4: Store buffer in service
        await currentService.storeBuffer('main', audioBuffer)

        // Verify buffer was stored
        const storedBuffer = currentService.getAudioBuffer('main')
        if (!storedBuffer) {
          throw new Error('Failed to store audio buffer')
        }

        // Step 5: Add track to controls (which updates Redux)
        await currentControls.addTrack({
          id: 'main',
          type: 'full',
          buffer: audioBuffer,
          duration: audioBuffer.duration,
          metadata: { name: 'Main Track' }
        })
      } catch (err) {
        console.error('🎵 AudioPlayer - Error loading audio:', err)
        // Clean up any partial state
        currentService?.storeBuffer('main', null as any)
        currentControls?.removeTrack('main')
      }
    }

    loadAudio()
  }, [audioId, dispatch])

  // Update speed when prop changes
  useEffect(() => {
    if (controls) {
      controls.setSpeed(speed)
    }
  }, [speed, controls])

  // Region management
  const addRegion = useCallback(() => {
    if (!controls || !state) return

    const start = Math.max(0, state.currentTime - 5)
    const end = Math.min(state.duration, state.currentTime + 5)

    controls.addRegion({
      start,
      end,
      color: `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(
        Math.random() * 255
      )}, ${Math.floor(Math.random() * 255)}, 0.2)`,
      label: `Region ${state.regions.size + 1}`,
      loop: false
    })
  }, [controls, state])

  const removeRegion = useCallback(
    (regionId: string) => {
      controls?.removeRegion(regionId)
    },
    [controls]
  )

  const updateRegionLabel = useCallback(
    (regionId: string, label: string) => {
      controls?.updateRegionLabel(regionId, label)
    },
    [controls]
  )

  const clearAllRegions = useCallback(() => {
    state?.regions.forEach((_, id) => controls?.removeRegion(id))
  }, [controls, state])

  const toggleLoop = useCallback(() => {
    if (!state?.activeRegionId || !controls) return

    const region = state.regions.get(state.activeRegionId)
    if (region) {
      controls.setRegionLoop(region.id, !region.loop)
    }
  }, [controls, state])

  // Format time helper
  const formatTime = useCallback((time: number): string => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }, [])

  if (!audioId) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography color='textSecondary'>
          Select an audio file to play
        </Typography>
      </Box>
    )
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 2
        }}
      >
        <CircularProgress size={24} sx={{ mr: 2 }} />
        <Typography>Loading audio...</Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Alert severity='error' sx={{ m: 2 }}>
        Error: {error}
      </Alert>
    )
  }

  if (!state || !controls) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography color='textSecondary'>
          Initializing audio player...
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      className={className}
      sx={{ width: '100%', maxWidth: 1000, mx: 'auto' }}
    >
      {/* Audio Visualizer */}
      <Paper elevation={2} sx={{ p: 2, mb: 2 }}>
        <AudioVisualizer
          audioState={state}
          audioService={service!}
          audioId={audioId?.toString() || ''}
          onRegionClick={(region: any) => controls.playRegion(region.id)}
          isLoading={loading}
        />
      </Paper>

      {/* Playback Controls */}
      <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
        <Stack direction='row' spacing={2} alignItems='center' sx={{ mb: 2 }}>
          <IconButton
            onClick={() =>
              state.isPlaying ? controls.pause() : controls.play()
            }
            size='large'
            aria-label={state.isPlaying ? 'Pause' : 'Play'}
          >
            {state.isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>

          <IconButton
            onClick={() => controls.stop()}
            size='large'
            aria-label='Stop'
          >
            <StopIcon />
          </IconButton>

          <IconButton
            onClick={toggleLoop}
            disabled={!state.activeRegionId}
            color={
              state.activeRegionId &&
              state.regions.get(state.activeRegionId)?.loop
                ? 'primary'
                : 'default'
            }
            size='large'
            aria-label='Loop region'
          >
            <LoopIcon />
          </IconButton>

          <Box sx={{ flex: 1 }}>
            <Slider
              value={state.currentTime}
              max={state.duration}
              onChange={(_, value) => controls.seek(value as number)}
              sx={{ mx: 2 }}
            />
          </Box>

          <Typography variant='body2' sx={{ minWidth: 80 }}>
            {formatTime(state.currentTime)} / {formatTime(state.duration)}
          </Typography>
        </Stack>

        {/* Speed Control */}
        {audioId && (
          <SpeedControl
            audioId={audioId}
            currentSpeed={speed}
            onSpeedChange={onSpeedChange || (() => {})}
            disabled={!state.tracks.has('main')}
          />
        )}
      </Paper>

      {/* Region Management */}
      <Paper elevation={1} sx={{ p: 2 }}>
        <Stack direction='row' spacing={2} alignItems='center' sx={{ mb: 2 }}>
          <Typography variant='h6'>Looping Regions</Typography>
          <Button
            startIcon={<AddIcon />}
            onClick={addRegion}
            size='small'
            variant='outlined'
          >
            Add Region
          </Button>
          <Button
            startIcon={<DeleteIcon />}
            onClick={clearAllRegions}
            disabled={state.regions.size === 0}
            size='small'
            variant='outlined'
            color='error'
          >
            Clear All
          </Button>
        </Stack>

        {state.regions.size > 0 ? (
          <Stack spacing={1}>
            {Array.from(state.regions.values()).map(region => (
              <EditableRegionChip
                key={region.id}
                region={region}
                isActive={state.activeRegionId === region.id}
                onPlay={() => controls.playRegion(region.id)}
                onDelete={() => removeRegion(region.id)}
                onLabelChange={(newLabel: string) =>
                  updateRegionLabel(region.id, newLabel)
                }
                formatTime={formatTime}
                maxDisplayLength={20}
              />
            ))}
          </Stack>
        ) : (
          <Typography variant='body2' color='textSecondary'>
            No regions created. Click "Add Region" to create looping sections.
          </Typography>
        )}
      </Paper>

      {/* DEBUG: Grain Parameters Control */}
      <GrainParamDebugUI audioId={audioId} />
    </Box>
  )
}

// DEBUG: Temporary grain parameter control component
export const GrainParamDebugUI: FC<{ audioId: number | null }> = ({
  audioId
}) => {
  const { state } = useAudioService({
    audioId: audioId?.toString() || ''
  })
  const [speedGroups] = useState([
    { speed: 0.25, label: 'Very Slow (1/4x)' },
    { speed: 0.5, label: 'Slow (1/2x)' },
    { speed: 0.75, label: 'Medium (3/4x)' },
    { speed: 1.0, label: 'Normal (1x)' },
    { speed: 1.25, label: 'Fast (1.25x)' },
    { speed: 1.5, label: 'Very Fast (1.5x)' }
  ])

  const [params, setParams] = useState<any>({})

  useEffect(() => {
    // Update params from window.grainParams
    const updateParams = () => {
      if ((window as any).grainParams) {
        setParams((window as any).grainParams.getAllParams())
      }
    }

    updateParams()
    const interval = setInterval(updateParams, 1000)
    return () => clearInterval(interval)
  }, [])

  const handleGrainSizeChange = (speed: number, newGrainSize: number) => {
    if ((window as any).grainParams) {
      const currentParams = (window as any).grainParams.getParamsForSpeed(speed)
      ;(window as any).grainParams.setParamsForSpeed(
        speed,
        newGrainSize,
        currentParams.overlap
      )
    }
  }

  const handleOverlapChange = (speed: number, newOverlap: number) => {
    if ((window as any).grainParams) {
      const currentParams = (window as any).grainParams.getParamsForSpeed(speed)
      ;(window as any).grainParams.setParamsForSpeed(
        speed,
        currentParams.grainSize,
        newOverlap
      )
    }
  }

  const resetDefaults = () => {
    if ((window as any).grainParams) {
      ;(window as any).grainParams.resetToDefaults()
    }
  }

  if (!(window as any).grainParams) {
    return null
  }

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Typography variant='h6' gutterBottom>
        🎛️ Grain Parameters Debug (Real-time)
      </Typography>

      <Stack spacing={2}>
        {speedGroups.map(({ speed, label }) => {
          const paramKey = speed.toString()
          const currentParams = params[paramKey]

          if (!currentParams) return null

          return (
            <Box key={speed}>
              <Typography variant='subtitle2' gutterBottom>
                {label}: grainSize={currentParams.grainSize?.toFixed(3)},
                overlap={currentParams.overlap?.toFixed(2)}
              </Typography>

              <Stack direction='row' spacing={2}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant='caption'>Grain Size (ms)</Typography>
                  <Slider
                    min={0.001}
                    max={0.1}
                    step={0.001}
                    value={currentParams.grainSize || 0.05}
                    onChange={(_, value) =>
                      handleGrainSizeChange(speed, value as number)
                    }
                    size='small'
                  />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant='caption'>Overlap</Typography>
                  <Slider
                    min={0.01}
                    max={0.9}
                    step={0.01}
                    value={currentParams.overlap || 0.3}
                    onChange={(_, value) =>
                      handleOverlapChange(speed, value as number)
                    }
                    size='small'
                  />
                </Box>
              </Stack>
            </Box>
          )
        })}

        <Button variant='outlined' onClick={resetDefaults}>
          Reset to Defaults
        </Button>

        <Typography variant='caption' color='text.secondary'>
          Changes apply immediately to all playing audio. Speed:{' '}
          {state?.speed?.toFixed(2) || 'N/A'}x currently active.
        </Typography>
      </Stack>
    </Paper>
  )
}
