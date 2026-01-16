import React, { useEffect, useRef, useState } from 'react'
import { AlphaTabApi } from '@coderline/alphatab'
import {
  Button,
  Box,
  Slider,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Grid
} from '@mui/material'

interface AudioStem {
  label: string
  url: string
}

interface AlphaTabPlayerProps {
  scoreFile: string // URL or path to the score file (e.g., .gp, .musicxml)
  videoUrl?: string // Video is now optional
  audioStems: AudioStem[]
}

/**
 * A component that renders a guitar tablature using alphaTab and
 * synchronizes it with a video player.
 */
export const AlphaTabPlayer: React.FC<AlphaTabPlayerProps> = ({
  scoreFile,
  videoUrl,
  audioStems
}) => {
  const alphaTabContainerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const apiRef = useRef<AlphaTabApi | null>(null)
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([])
  const masterElementRef = useRef<HTMLMediaElement | null>(null)

  // State for looping functionality
  const [loopActive, setLoopActive] = useState(false)
  const [loopStart, setLoopStart] = useState('0')
  const [loopEnd, setLoopEnd] = useState('10')

  // Ensure the refs array is clean for re-renders
  audioRefs.current = []

  // Effect for AlphaTab instance management
  useEffect(() => {
    if (!alphaTabContainerRef.current) return

    // Configuration for alphaTab
    const settings = {
      // The file to load
      file: scoreFile,
      // Player configuration
      player: {
        // Enable the player
        enable: true,
        // We use the video as the master clock, so we disable the
        // built-in player controls and sound output.
        enablePlayer: false,
        // We still need a soundfont for time calculations.
        soundFont:
          'https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/soundfont/sonivox.sf2'
      }
    }

    const api = new AlphaTabApi(alphaTabContainerRef.current, settings)
    apiRef.current = api

    return () => {
      api.destroy()
      apiRef.current = null
    }
  }, [scoreFile]) // Only re-initializes when the score file changes.

  // Effect for master element event listeners (sync and loop)
  useEffect(() => {
    masterElementRef.current =
      videoRef.current || (audioRefs.current && audioRefs.current[0])
    const masterElement = masterElementRef.current
    if (!masterElement || !apiRef.current) return

    // If a video exists, all audio elements are slaves.
    // If not, the first audio element is the master, so the rest are slaves.
    const slaveElements = videoRef.current
      ? audioRefs.current
      : audioRefs.current.slice(1)

    const handlePlay = () => slaveElements.forEach(a => a?.play())
    const handlePause = () => slaveElements.forEach(a => a?.pause())
    // When seeking, pause audio to prevent it from playing out of sync
    const handleSeeking = () => slaveElements.forEach(a => a?.pause())
    // When seek is complete, set all audio tracks to the new time and play if needed
    const handleSeeked = () => {
      const newTime = masterElement.currentTime
      slaveElements.forEach(audio => {
        if (audio) {
          audio.currentTime = newTime
          if (!masterElement.paused) {
            // Use a catch block to handle potential browser interruptions
            audio.play().catch(e => console.error('Audio play failed', e))
          }
        }
      })
    }

    // This handler is the core of the alphaTab synchronization and looping.
    // It's called whenever the master element's time updates.
    const handleTimeUpdate = () => {
      const api = apiRef.current
      if (!api) return

      const currentTime = masterElement.currentTime
      const start = parseFloat(loopStart)
      const end = parseFloat(loopEnd)

      // A-B Loop Logic: If loop is active and we've passed the end point
      if (loopActive && !isNaN(start) && !isNaN(end) && currentTime >= end) {
        masterElement.currentTime = start
        // The 'seeked' event will sync all slave tracks.
        return // Exit early to prevent unnecessary re-renders
      }

      // AlphaTab Sync Logic
      const masterTime = currentTime * 1000
      if (api.timePosition !== masterTime) {
        api.timePosition = masterTime
      }
    }

    masterElement.addEventListener('timeupdate', handleTimeUpdate)
    masterElement.addEventListener('play', handlePlay)
    masterElement.addEventListener('pause', handlePause)
    masterElement.addEventListener('seeking', handleSeeking)
    masterElement.addEventListener('seeked', handleSeeked)

    // Cleanup for this effect
    return () => {
      masterElement.removeEventListener('timeupdate', handleTimeUpdate)
      masterElement.removeEventListener('play', handlePlay)
      masterElement.removeEventListener('pause', handlePause)
      masterElement.removeEventListener('seeking', handleSeeking)
      masterElement.removeEventListener('seeked', handleSeeked)
    }
  }, [loopActive, loopStart, loopEnd, videoUrl, audioStems]) // Re-run when loop state or master element changes

  const handleVolumeChange = (index: number, volume: number) => {
    const audio = audioRefs.current[index]
    if (audio) {
      // The Material-UI slider gives a value from 0-100.
      // The HTML5 audio volume property is a value from 0.0-1.0.
      audio.volume = volume / 100
    }
  }

  const handleSetLoopStart = () => {
    if (masterElementRef.current) {
      // Use toFixed(2) for a cleaner display in the text field
      setLoopStart(masterElementRef.current.currentTime.toFixed(2))
    }
  }

  const handleSetLoopEnd = () => {
    if (masterElementRef.current) {
      const newEndTime = masterElementRef.current.currentTime.toFixed(2)
      setLoopEnd(newEndTime)
    }
  }

  return (
    <div>
      {/* This div is where alphaTab will render the score */}
      <div
        ref={alphaTabContainerRef}
        style={{ width: '100%', overflow: 'auto' }}
      ></div>

      {/* A-B Loop and Mixer Controls */}
      <Grid container spacing={2} sx={{ p: 2, mt: 1 }}>
        {/* Loop Controls */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: '4px' }}>
            <Typography variant='h6' gutterBottom>
              A/B Loop
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={loopActive}
                  onChange={e => setLoopActive(e.target.checked)}
                />
              }
              label='Enable Loop'
            />
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Button
                variant='outlined'
                size='small'
                onClick={handleSetLoopStart}
                disabled={!loopActive}
              >
                Set Start
              </Button>
              <Button
                variant='outlined'
                size='small'
                onClick={handleSetLoopEnd}
                disabled={!loopActive}
              >
                Set End
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <TextField
                label='Start (s)'
                type='number'
                value={loopStart}
                onChange={e => setLoopStart(e.target.value)}
                size='small'
                disabled={!loopActive}
              />
              <TextField
                label='End (s)'
                type='number'
                value={loopEnd}
                onChange={e => setLoopEnd(e.target.value)}
                size='small'
                disabled={!loopActive}
              />
            </Box>
          </Box>
        </Grid>

        {/* Volume Mixer */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: '4px' }}>
            <Typography variant='h6' gutterBottom>
              Audio Mixer
            </Typography>
            {audioStems.map((stem, index) => (
              <Box
                key={stem.label}
                sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}
              >
                <Typography sx={{ minWidth: '100px' }}>{stem.label}</Typography>
                <Slider
                  defaultValue={100}
                  aria-label={`${stem.label} volume`}
                  onChange={(_, value) =>
                    handleVolumeChange(index, value as number)
                  }
                />
              </Box>
            ))}
          </Box>
        </Grid>
      </Grid>

      {/* Simple Editor Controls Example */}
      <Box sx={{ p: 2, mt: 1, border: '1px solid #ccc', borderRadius: '4px' }}>
        <Typography variant='h6' gutterBottom>
          Editor Actions
        </Typography>
        <Button
          variant='contained'
          onClick={() => {
            // Use the alphaTex format to add a C note on the A string (5th string, 3rd fret)
            apiRef.current?.tex('. (5 3)')
          }}
        >
          Add Note (C on A string)
        </Button>
      </Box>

      {/* The video player is the master controller if a URL is provided */}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          muted
          style={{ width: '100%', marginTop: '20px' }}
        />
      )}

      {/* Audio elements for each stem.
          If no video, the first audio element becomes the master controller.
          The others are hidden and controlled programmatically. */}
      {audioStems.map((stem, index) => (
        <audio
          key={stem.url}
          ref={el => (audioRefs.current[index] = el)}
          src={stem.url}
          preload='auto'
          // Show controls only for the first audio element IF there is no video
          controls={!videoUrl && index === 0}
          style={
            !videoUrl && index === 0 ? { width: '100%', marginTop: '20px' } : {}
          }
        />
      ))}
    </div>
  )
}
