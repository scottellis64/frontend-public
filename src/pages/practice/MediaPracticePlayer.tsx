import { FC, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { ResourceManifest, AudioConfig } from '@fretstop/types'
import { AudioPlayer } from 'components'
import './MediaPracticePlayer.css'

interface MediaPracticePlayerProps {
  audioId: string | null
  audioUrl?: string
  size?: 'small' | 'medium' | 'large' | 'responsive'
  audioResource?: ResourceManifest<AudioConfig>
}

export const MediaPracticePlayer: FC<MediaPracticePlayerProps> = ({
  audioId,
  audioUrl,
  size = 'responsive',
  audioResource
}) => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Initialize selected audio ID from URL parameter
  const selectedAudioId: number | null = useMemo(
    () => (audioId ? parseInt(audioId) : null),
    [audioId]
  )

  const [playbackSpeed, setPlaybackSpeed] = useState(1.0)

  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackSpeed(speed)
  }, [])

  // Load audio when audioUrl changes
  useEffect(() => {
    const audioElement = audioRef.current
    if (!audioElement) return

    if (audioUrl) {
      console.log(`� Setting audio src to: ${audioUrl}`)
      if (audioElement.src !== audioUrl) {
        audioElement.src = audioUrl
        audioElement.load()
      }
    } else {
      console.log('🚫 Clearing audio src because no URL is available')
      if (audioElement.src) {
        audioElement.removeAttribute('src')
        audioElement.load()
      }
    }
  }, [audioUrl])

  // Determine CSS class based on size
  const getAudioPlayerClass = useCallback(() => {
    switch (size) {
      case 'small':
        return 'audio-player audio-player-small'
      case 'medium':
        return 'audio-player audio-player-medium'
      case 'large':
        return 'audio-player audio-player-large'
      case 'responsive':
      default:
        return 'audio-player audio-player-responsive'
    }
  }, [size])

  if (!audioId && !audioUrl && !audioResource) {
    return (
      <div className='audio-player'>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            color: '#666',
            borderRadius: '8px'
          }}
        >
          Select a audio to play
        </div>
      </div>
    )
  }

  // Show loading state when we have a audio resource but no URL yet
  if (audioResource && !audioUrl) {
    return (
      <div className='audio-player'>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            color: '#666',
            borderRadius: '8px'
          }}
        >
          No audio URL available. Check console for errors.
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={getAudioPlayerClass()}
      style={{
        // Ensure the audio player respects its container size without clipping
        width: '100%',
        height: 'auto',
        maxHeight: '100%',
        minHeight:
          size === 'small' ? '150px' : size === 'medium' ? '200px' : 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <AudioPlayer
        audioId={selectedAudioId}
        speed={playbackSpeed}
        onSpeedChange={handleSpeedChange}
      />
      {audioResource && (
        <div
          style={{
            marginTop: '8px',
            fontSize: '14px',
            color: '#666',
            padding: '0 8px 8px 8px'
          }}
        >
          {audioResource.name}
        </div>
      )}
    </div>
  )
}
