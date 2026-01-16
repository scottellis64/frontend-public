import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { container } from 'tsyringe'
import type { AudioState } from 'types'
import type { AudioService } from 'service'
import { AUDIO_TOKENS } from 'service'
import { selectAudioPlayback, useAppSelector } from 'store'

export interface UseAudioServiceOptions {
  audioId: string
  onStateChange?: (state: AudioState) => void
}

export function useAudioService(options: UseAudioServiceOptions) {
  const { audioId, onStateChange } = options
  const serviceRef = useRef<AudioService>()
  const [isInitialized, setIsInitialized] = useState(false)

  // Get state from Redux
  const playbackState = useAppSelector(state =>
    selectAudioPlayback(state, audioId)
  )

  // Convert Redux state to AudioState format
  const state: AudioState | undefined = useMemo(() => {
    if (!playbackState) return undefined

    return {
      isPlaying: playbackState.isPlaying,
      currentTime: playbackState.currentTime,
      duration: playbackState.duration,
      speed: playbackState.speed,
      volume: playbackState.volume,
      tracks: new Map(Object.entries(playbackState.tracks)),
      regions: new Map(Object.entries(playbackState.regions)),
      activeRegionId: playbackState.activeRegionId
    }
  }, [
    playbackState?.isPlaying,
    playbackState?.currentTime,
    playbackState?.duration,
    playbackState?.speed,
    playbackState?.volume,
    Object.keys(playbackState?.tracks || {}).join(','),
    Object.keys(playbackState?.regions || {}).join(','),
    JSON.stringify(playbackState?.regions || {}),
    playbackState?.activeRegionId,
    playbackState?.bufferLoaded
  ])

  useEffect(() => {
    const service = container.resolve<AudioService>(AUDIO_TOKENS.AUDIO_SERVICE)
    serviceRef.current = service

    service.onStateChange = (changedAudioId, newState) => {
      // Only handle state changes for our audioId
      if (changedAudioId === audioId) {
        onStateChange?.(newState)
      }
    }

    // Mark as initialized to trigger re-render (deferred to avoid render conflicts)
    Promise.resolve().then(() => setIsInitialized(true))

    return () => {
      // Clear the active audioId when the hook unmounts
      if (serviceRef.current) {
        serviceRef.current.clearActiveAudioId(audioId)
      }
    }
  }, [audioId, onStateChange])

  const service = isInitialized ? (serviceRef.current ?? null) : null
  const controls = service?.getControls(audioId) ?? null

  // Initialize service on first user interaction
  const initializeService = useCallback(async () => {
    const currentService = serviceRef.current
    if (currentService) {
      try {
        await currentService.initialize()
        // Use setTimeout to defer state update to next tick
        Promise.resolve().then(() => setIsInitialized(true))
      } catch (err) {
        console.error('Service initialization failed:', err)
      }
    }
  }, [])

  return {
    state,
    controls,
    service,
    initializeService
  }
}
