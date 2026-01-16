import React, { useRef, useEffect, useCallback, useState } from 'react'
import WaveSurfer from 'wavesurfer.js'
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.js'
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.js'
import {
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Slider
} from '@mui/material'
import { ZoomIn, ZoomOut, FitScreen } from '@mui/icons-material'
import type { AudioState, AudioRegion } from 'types'
import type { AudioService } from 'service'
import { useAppSelector, selectAudioPlayback } from 'store'
import { saveZoomToStorage, loadZoomFromStorage } from 'utils'

// Helper function to convert AudioBuffer to WAV blob
const audioBufferToWav = (audioBuffer: AudioBuffer): Blob => {
  const numberOfChannels = audioBuffer.numberOfChannels
  const sampleRate = audioBuffer.sampleRate
  const length = audioBuffer.length

  // Create a WAV file from the AudioBuffer
  const wavBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2)
  const view = new DataView(wavBuffer)

  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + length * numberOfChannels * 2, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numberOfChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numberOfChannels * 2, true)
  view.setUint16(32, numberOfChannels * 2, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, length * numberOfChannels * 2, true)

  // Convert audio data
  let offset = 44
  for (let i = 0; i < length; i++) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const sample = Math.max(
        -1,
        Math.min(1, audioBuffer.getChannelData(channel)[i])
      )
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true
      )
      offset += 2
    }
  }

  return new Blob([wavBuffer], { type: 'audio/wav' })
}

// Helper function to calculate distance between two touch points
const getNativeTouchDistance = (touches: TouchList): number => {
  if (touches.length < 2) return 0
  const touch1 = touches[0]
  const touch2 = touches[1]
  return Math.sqrt(
    Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
  )
}

interface AudioVisualizerProps {
  audioState: AudioState
  audioService: AudioService
  audioId: string
  height?: number
  waveColor?: string
  progressColor?: string
  cursorColor?: string
  onRegionClick?: (region: AudioRegion) => void
  className?: string
  isLoading?: boolean
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  audioState,
  audioService,
  audioId,
  height = 120,
  waveColor = '#4F4A85',
  progressColor = '#383351',
  cursorColor = '#383351',
  onRegionClick,
  className,
  isLoading = false
}) => {
  // Get playback state to access bufferLoaded flag
  const playbackState = useAppSelector(state =>
    selectAudioPlayback(state, audioId)
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const wavesurferRef = useRef<WaveSurfer | null>(null)
  const regionsPluginRef = useRef<RegionsPlugin | null>(null)
  const isReadyRef = useRef<boolean>(false)
  const isLoadingRef = useRef<boolean>(false)
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Drag-to-create region state
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<{
    x: number
    time: number
  } | null>(null)
  const [dragEnd, setDragEnd] = useState<{ x: number; time: number } | null>(
    null
  )
  const dragOverlayRef = useRef<HTMLDivElement>(null)

  // Zoom state using WaveSurfer's native zoom
  const [pxPerSec, setPxPerSec] = useState(100) // pixels per second for zoom level
  const [containerWidth, setContainerWidth] = useState<number | null>(null)
  const [isWaveSurferReady, setIsWaveSurferReady] = useState(false)
  const resizeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Touch/pinch zoom state - only setters needed for reset functionality
  const [, setTouchStartDistance] = useState<number | null>(null)
  const [, setTouchStartZoom] = useState<number | null>(null)
  const [, setIsPinching] = useState(false)

  // Force touch handler refresh
  const [touchHandlerKey, setTouchHandlerKey] = useState(0)
  const nativeListenersAttachedRef = useRef(false)

  // Use refs to avoid stale closures in touch handlers
  const pxPerSecRef = useRef(pxPerSec)
  const audioIdRef = useRef(audioId)

  // Update refs when values change
  useEffect(() => {
    pxPerSecRef.current = pxPerSec
    audioIdRef.current = audioId
  }, [pxPerSec, audioId])

  // Debounced region update function
  const debouncedUpdateRegion = useCallback(
    (regionId: string, start: number, end: number) => {
      // Clear existing timeout
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current)
      }

      // Set new timeout for debounced update
      updateTimeoutRef.current = setTimeout(() => {
        const controls = audioService.getControls(audioId)
        controls?.updateRegion(regionId, start, end)
      }, 300) // 300ms debounce delay
    },
    [audioService, audioId]
  )

  // Convert pixel position to time using WaveSurfer's native zoom
  const pixelToTime = useCallback(
    (x: number): number => {
      if (!containerRef.current || audioState.duration === 0) return 0

      // With WaveSurfer's native zoom, pixel position directly maps to time
      return x / pxPerSec
    },
    [audioState.duration, pxPerSec]
  )

  // Handle mouse down for drag start
  const handleMouseDown = useCallback(
    (event: React.MouseEvent) => {
      if (!isReadyRef.current || event.button !== 0) return // Only left mouse button

      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = event.clientX - rect.left
      const time = pixelToTime(x)

      setIsDragging(true)
      setDragStart({ x, time })
      setDragEnd({ x, time })
    },
    [pixelToTime]
  )

  // Handle mouse move during drag
  const handleMouseMove = useCallback(
    (event: React.MouseEvent) => {
      if (!isDragging || !dragStart) return

      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = event.clientX - rect.left
      const time = pixelToTime(x)

      setDragEnd({ x, time })
    },
    [isDragging, dragStart, pixelToTime]
  )

  // Handle mouse up to complete drag
  const handleMouseUp = useCallback(() => {
    if (!isDragging || !dragStart || !dragEnd) return

    const startTime = Math.min(dragStart.time, dragEnd.time)
    const endTime = Math.max(dragStart.time, dragEnd.time)

    // Only create region if drag distance is significant (at least 0.1 seconds)
    if (endTime - startTime >= 0.1) {
      const controls = audioService.getControls(audioId)
      if (controls) {
        controls.addRegion({
          start: startTime,
          end: endTime,
          color: `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(
            Math.random() * 255
          )}, ${Math.floor(Math.random() * 255)}, 0.2)`,
          label: `Region ${audioState.regions.size + 1}`,
          loop: false
        })
      }
    }

    // Reset drag state
    setIsDragging(false)
    setDragStart(null)
    setDragEnd(null)
  }, [
    isDragging,
    dragStart,
    dragEnd,
    audioService,
    audioId,
    audioState.regions.size
  ])

  // Handle mouse leave to cancel drag
  const handleMouseLeave = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      setDragStart(null)
      setDragEnd(null)
    }
  }, [isDragging])

  // Zoom controls using WaveSurfer's native zoom
  const handleZoomIn = useCallback(() => {
    setPxPerSec(prev => {
      const newZoom = Math.min(prev * 1.5, 1000) // Max 1000 px/sec
      saveZoomToStorage(audioId, newZoom)
      return newZoom
    })
  }, [audioId])

  const handleZoomOut = useCallback(() => {
    setPxPerSec(prev => {
      const newZoom = Math.max(prev / 1.5, 10) // Min 10 px/sec
      saveZoomToStorage(audioId, newZoom)
      return newZoom
    })
  }, [audioId])

  const handleZoomReset = useCallback(() => {
    const defaultZoom = 100 // Default zoom level
    setPxPerSec(defaultZoom)
    saveZoomToStorage(audioId, defaultZoom)
  }, [audioId])

  const handleZoomChange = useCallback(
    (_: Event, value: number | number[]) => {
      const newZoom = value as number
      setPxPerSec(newZoom)
      saveZoomToStorage(audioId, newZoom)
    },
    [audioId]
  )

  // Add non-passive wheel event listener for zoom
  useEffect(() => {
    let intervalId: NodeJS.Timeout
    let cleanup: (() => void) | undefined

    const attachWheelListener = () => {
      const container = containerRef.current
      if (!container) {
        // Container not ready for wheel listener
        return false
      }

      // Wheel event listener attached

      const handleWheelNonPassive = (event: WheelEvent) => {
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          const delta = event.deltaY > 0 ? 0.9 : 1.1
          setPxPerSec(prev => {
            const newZoom = Math.max(10, Math.min(1000, prev * delta))
            saveZoomToStorage(audioId, newZoom)
            return newZoom
          })
        }
      }

      // Add non-passive event listener
      container.addEventListener('wheel', handleWheelNonPassive, {
        passive: false
      })

      cleanup = () => {
        container.removeEventListener('wheel', handleWheelNonPassive)
      }

      return true
    }

    // Try to attach immediately
    if (!attachWheelListener()) {
      // If container not ready, poll for it
      const pollForContainer = () => {
        intervalId = setInterval(() => {
          if (attachWheelListener()) {
            clearInterval(intervalId)
          }
        }, 150) // Check every 150ms

        // Stop polling after reasonable time
        setTimeout(() => {
          clearInterval(intervalId)
          // Wheel listener polling timeout
        }, 3000)
      }

      // Give DOM time to settle before starting polling
      setTimeout(pollForContainer, 100)
    }

    return () => {
      clearInterval(intervalId)
      if (cleanup) {
        cleanup()
      }
    }
  }, [audioId])

  // Add native touch event listeners as backup
  useEffect(() => {
    let intervalId: NodeJS.Timeout
    let cleanup: (() => void) | undefined

    const attachListeners = () => {
      const container = containerRef.current
      if (!container) {
        // Container not ready for touch listeners
        return false
      }

      // If listeners already attached to this container for this audioId, skip
      if (nativeListenersAttachedRef.current && cleanup) {
        // Touch listeners already attached, skipping
        return true
      }

      // Always clean up any existing listeners first, regardless of state
      if (cleanup) {
        cleanup()
        cleanup = undefined
        nativeListenersAttachedRef.current = false
      }

      // Adding touch event listeners to container

      // Use refs to avoid stale closures
      let currentTouchStartDistance: number | null = null
      let currentTouchStartZoom: number | null = null
      let currentIsPinching = false

      const handleNativeTouchStart = (event: TouchEvent) => {
        if (event.touches.length === 1) {
          currentIsPinching = false
          currentTouchStartDistance = null
          currentTouchStartZoom = null
          setIsPinching(false)
          setTouchStartDistance(null)
          setTouchStartZoom(null)
          return
        }

        if (
          event.touches.length === 2 &&
          isReadyRef.current &&
          isWaveSurferReady
        ) {
          event.preventDefault()
          event.stopPropagation()

          // Prevent browser zoom globally
          document.body.style.touchAction = 'none'

          const distance = getNativeTouchDistance(event.touches)
          // Pinch gesture started
          currentTouchStartDistance = distance
          currentTouchStartZoom = pxPerSecRef.current
          currentIsPinching = true
          setTouchStartDistance(distance)
          setTouchStartZoom(pxPerSecRef.current)
          setIsPinching(true)
        }
      }

      const handleNativeTouchMove = (event: TouchEvent) => {
        if (
          event.touches.length === 2 &&
          currentTouchStartDistance &&
          currentTouchStartZoom &&
          currentIsPinching &&
          isReadyRef.current &&
          isWaveSurferReady
        ) {
          event.preventDefault()
          event.stopPropagation()
          const currentDistance = getNativeTouchDistance(event.touches)
          const scale = currentDistance / currentTouchStartDistance
          const newZoom = Math.max(
            10,
            Math.min(1000, currentTouchStartZoom * scale)
          )
          // Pinch gesture moved
          setPxPerSec(newZoom)
          saveZoomToStorage(audioIdRef.current, newZoom)
        }
      }

      const handleNativeTouchEnd = (event: TouchEvent) => {
        // Touch event ended

        if (event.touches.length < 2) {
          // Pinch gesture ended

          // Restore browser zoom behavior
          document.body.style.touchAction = ''

          currentIsPinching = false
          currentTouchStartDistance = null
          currentTouchStartZoom = null
          setIsPinching(false)
          setTouchStartDistance(null)
          setTouchStartZoom(null)
        }
      }

      // Add native touch event listeners with passive: false
      container.addEventListener('touchstart', handleNativeTouchStart, {
        passive: false
      })
      container.addEventListener('touchmove', handleNativeTouchMove, {
        passive: false
      })
      container.addEventListener('touchend', handleNativeTouchEnd, {
        passive: false
      })

      nativeListenersAttachedRef.current = true

      cleanup = () => {
        // Removing touch event listeners
        container.removeEventListener('touchstart', handleNativeTouchStart)
        container.removeEventListener('touchmove', handleNativeTouchMove)
        container.removeEventListener('touchend', handleNativeTouchEnd)
        nativeListenersAttachedRef.current = false
      }
      return true
    }

    // Try to attach immediately
    if (!attachListeners()) {
      // If container not ready, poll for it with a smarter approach
      const pollForContainer = () => {
        intervalId = setInterval(() => {
          if (attachListeners()) {
            clearInterval(intervalId)
          }
        }, 150) // Check every 150ms (even less aggressive)

        // Stop polling after reasonable time
        setTimeout(() => {
          clearInterval(intervalId)
          // Touch listener polling timeout
        }, 3000) // Only poll for 3 seconds max
      }

      // Give DOM time to settle before starting polling
      setTimeout(pollForContainer, 100)
    }

    // Note: timeoutId is set above in pollForContainer if needed

    return () => {
      clearInterval(intervalId)
      if (cleanup) {
        cleanup()
      }
    }
  }, [audioId, touchHandlerKey])

  // Consolidated measurement function
  const measureAndSetContainerWidth = useCallback(() => {
    const ws = wavesurferRef.current
    if (!ws || !isReadyRef.current || !containerRef.current) return

    // Temporarily hide the content to get accurate container measurement
    const wrapper = ws.getWrapper()
    if (wrapper) {
      wrapper.style.display = 'none'
    }

    requestAnimationFrame(() => {
      if (containerRef.current) {
        const measuredWidth = containerRef.current.offsetWidth
        setContainerWidth(measuredWidth)

        // Update shadow DOM scroll container width
        try {
          const scrollContainer = ws.getWrapper().parentNode as HTMLElement
          if (scrollContainer) {
            scrollContainer.style.width = `${measuredWidth}px`
          }
        } catch (error) {
          console.error('Error updating scroll container width:', error)
        }

        // Restore display
        if (wrapper) {
          wrapper.style.display = ''
        }
      } else {
        console.error('WaveSurfer container not ready to measure')
      }
    })
  }, [])

  // Track previous audioId to detect actual changes
  const prevAudioIdRef = useRef<string | null>(null)

  // Load saved zoom level on mount and reset touch state when audioId changes
  useEffect(() => {
    const savedZoom = loadZoomFromStorage(audioId)
    if (savedZoom) {
      setPxPerSec(savedZoom)
    }

    // Only reset touch state and force refresh when actually switching audio files
    const isInitialMount = prevAudioIdRef.current === null
    const isAudioSwitch =
      prevAudioIdRef.current !== null && prevAudioIdRef.current !== audioId

    if (isAudioSwitch) {
      setIsPinching(false)
      setTouchStartDistance(null)
      setTouchStartZoom(null)
      setTouchHandlerKey(prev => prev + 1) // Force touch handler refresh
      nativeListenersAttachedRef.current = false // Reset native listeners flag
      // Touch state reset (audio switched)
    } else if (isInitialMount) {
      // On initial mount, just reset state without forcing refresh
      setIsPinching(false)
      setTouchStartDistance(null)
      setTouchStartZoom(null)
      nativeListenersAttachedRef.current = false
      // Initial touch state setup
    }

    prevAudioIdRef.current = audioId
  }, [audioId])

  // Debug touch handler attachment - removed noisy logging

  // Measure container width at a narrow zoom level, then apply actual zoom
  useEffect(() => {
    if (isWaveSurferReady && !containerWidth) {
      measureAndSetContainerWidth()
    }
  }, [isWaveSurferReady, containerWidth, measureAndSetContainerWidth])

  // Debounced window resize handler to recalculate container width
  useEffect(() => {
    const handleResize = () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }

      resizeTimeoutRef.current = setTimeout(() => {
        measureAndSetContainerWidth()
      }, 150) // 150ms debounce
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current)
      }
    }
  }, [measureAndSetContainerWidth])

  // Apply WaveSurfer's native zoom when pxPerSec changes (after initial measurement)
  useEffect(() => {
    const ws = wavesurferRef.current
    if (ws && isReadyRef.current && containerWidth) {
      ws.zoom(pxPerSec)
    }
  }, [pxPerSec, containerWidth])

  // Create regions plugin and set up event listeners
  const createRegionsPlugin = useCallback(() => {
    const regionsPlugin = RegionsPlugin.create()

    // Regions plugin event listeners
    regionsPlugin.on('region-clicked', region => {
      const audioRegion = {
        id: region.id,
        start: region.start,
        end: region.end,
        color: region.color,
        label: region.content?.toString() || '',
        loop: false
      }
      onRegionClick?.(audioRegion)
    })

    // Handle region updates with debouncing
    regionsPlugin.on('region-updated', region => {
      // Only update if WaveSurfer is ready and this is not during initial setup
      if (isReadyRef.current) {
        debouncedUpdateRegion(region.id, region.start, region.end)
      }
    })

    // Handle final region update when user finishes dragging/resizing
    regionsPlugin.on('region-update', region => {
      // Only update if WaveSurfer is ready and this is not during initial setup
      if (isReadyRef.current) {
        // Clear any pending debounced update and apply immediately
        if (updateTimeoutRef.current) {
          clearTimeout(updateTimeoutRef.current)
          updateTimeoutRef.current = null
        }
        const controls = audioService.getControls(audioId)
        if (region) {
          controls?.updateRegion(region.id, region.start, region.end)
        }
      }
    })

    return regionsPlugin
  }, [onRegionClick]) // Only depend on onRegionClick, use refs for other values

  // Load audio data
  useEffect(() => {
    // Clear existing waveform when audio ID changes or when loading
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy()
      wavesurferRef.current = null
      isReadyRef.current = false
    }

    if (
      !containerRef.current ||
      !audioState.tracks.size ||
      !playbackState?.bufferLoaded
    ) {
      return
    }

    // Create regions plugin
    const regionsPlugin = createRegionsPlugin()
    regionsPluginRef.current = regionsPlugin

    // Create new WaveSurfer instance
    const wavesurfer: WaveSurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor,
      progressColor,
      cursorColor,
      height,
      normalize: true,
      fillParent: false, // Don't stretch to fill container
      hideScrollbar: false, // Show scrollbar when zoomed
      minPxPerSec: 100, // Initial zoom level
      plugins: [
        regionsPlugin,
        TimelinePlugin.create({
          height: 20,
          insertPosition: 'beforebegin',
          timeInterval: 1, // 1 second intervals
          primaryLabelInterval: 5, // Primary labels every 5 seconds
          secondaryLabelInterval: 1, // Secondary labels every 1 second
          style: {
            fontSize: '10px',
            color: '#999'
          }
        })
      ]
    })
    wavesurferRef.current = wavesurfer

    // WaveSurfer instance is created, buffer loading is handled in separate effect

    // Add ready event listener to sync regions and position when WaveSurfer is ready
    wavesurfer.on('ready', () => {
      isReadyRef.current = true
      setIsWaveSurferReady(true)

      // Reset touch state when WaveSurfer becomes ready
      setIsPinching(false)
      setTouchStartDistance(null)
      setTouchStartZoom(null)
      // WaveSurfer ready

      // Sync initial playback position
      if (audioState.duration > 0) {
        wavesurfer.seekTo(audioState.currentTime / audioState.duration)
      }

      // Sync all regions
      const regions = regionsPluginRef.current
      if (regions) {
        audioState.regions.forEach(region => {
          try {
            regions.addRegion({
              id: region.id,
              start: region.start,
              end: region.end,
              color: region.color,
              content: region.label
            })
          } catch (error) {
            console.error('🎵 AudioVisualizer - Error adding region:', error)
          }
        })
      }
    })

    return () => {
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy()
        wavesurferRef.current = null
      }
      regionsPluginRef.current = null
      isReadyRef.current = false
      setIsWaveSurferReady(false)
      // Clear any pending debounced updates
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current)
        updateTimeoutRef.current = null
      }
      // Reset touch state on cleanup
      setIsPinching(false)
      setTouchStartDistance(null)
      setTouchStartZoom(null)
    }
  }, [
    audioState.tracks.size,
    height,
    waveColor,
    progressColor,
    cursorColor,
    isLoading,
    playbackState?.bufferLoaded
  ])

  // Load audio buffer when available
  useEffect(() => {
    const ws = wavesurferRef.current
    if (
      !ws ||
      !audioState.tracks.size ||
      isLoadingRef.current ||
      !playbackState?.bufferLoaded
    )
      return

    const firstTrack = Array.from(audioState.tracks.values())[0]
    if (!firstTrack) {
      return
    }

    const loadBuffer = async () => {
      // Check if WaveSurfer instance still exists (component might have unmounted)
      if (!wavesurferRef.current) {
        return
      }

      const audioBuffer = audioService.getAudioBuffer(firstTrack.id)
      if (!audioBuffer) {
        return
      }

      isLoadingRef.current = true

      let audioUrl: string | null = null
      try {
        // Convert AudioBuffer to WAV blob for WaveSurfer
        const wavBlob = audioBufferToWav(audioBuffer)
        audioUrl = URL.createObjectURL(wavBlob)

        // Double-check WaveSurfer still exists before loading
        if (!wavesurferRef.current) {
          return
        }

        await ws.load(audioUrl)
        isLoadingRef.current = false
      } catch (error) {
        // Only log non-abort errors to reduce noise
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('🎵 AudioVisualizer - Error loading audio:', error)
        }
        isLoadingRef.current = false
      } finally {
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl)
        }
      }
    }

    loadBuffer()
  }, [
    audioState.tracks.size,
    audioService,
    playbackState?.bufferLoaded,
    audioId
  ])

  // Sync with audio state (playback position and region updates)
  useEffect(() => {
    const ws = wavesurferRef.current
    if (!ws || !isReadyRef.current) return

    // Update playback position
    ws.seekTo(audioState.currentTime / audioState.duration)
  }, [audioState.currentTime, audioState.duration])

  // Sync region changes (including label updates and new regions) with WaveSurfer
  useEffect(() => {
    const regions = regionsPluginRef.current
    if (!regions || !isReadyRef.current) return

    const wavesurferRegions = regions.getRegions()
    const wavesurferRegionIds = new Set(wavesurferRegions.map(r => r.id))
    const stateRegionIds = new Set(audioState.regions.keys())

    // Add new regions that don't exist in WaveSurfer
    audioState.regions.forEach(region => {
      if (!wavesurferRegionIds.has(region.id)) {
        try {
          regions.addRegion({
            id: region.id,
            start: region.start,
            end: region.end,
            color: region.color,
            content: region.label
          })
        } catch (error) {
          console.error('🎵 AudioVisualizer - Error adding region:', error)
        }
      }
    })

    // Remove regions that no longer exist in state
    wavesurferRegions.forEach(wavesurferRegion => {
      if (!stateRegionIds.has(wavesurferRegion.id)) {
        try {
          wavesurferRegion.remove()
        } catch (error) {
          console.error('🎵 AudioVisualizer - Error removing region:', error)
        }
      }
    })

    // Update existing regions with any changes (including label updates)
    audioState.regions.forEach(region => {
      const existingRegion = wavesurferRegions.find(r => r.id === region.id)
      if (existingRegion) {
        // Update region content (label) if it has changed
        if (existingRegion.content !== region.label) {
          existingRegion.setContent(region.label || '')
        }
      }
    })
  }, [audioState.regions])

  if (!audioState.tracks.size) {
    return (
      <Box
        sx={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed #ccc',
          borderRadius: 1
        }}
      >
        {isLoading ? (
          <CircularProgress size={24} />
        ) : (
          <Typography variant='body2' color='textSecondary'>
            No audio loaded
          </Typography>
        )}
      </Box>
    )
  }

  return (
    <Box
      className={className}
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
        overflow: 'hidden' // Prevent any expansion
      }}
    >
      {/* Zoom Controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 1,
          p: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.05)',
          borderRadius: 1
        }}
      >
        <IconButton
          size='small'
          onClick={handleZoomOut}
          disabled={pxPerSec <= 10}
        >
          <ZoomOut />
        </IconButton>

        <Slider
          value={pxPerSec}
          min={10}
          max={1000}
          step={10}
          onChange={handleZoomChange}
          sx={{ width: 100, mx: 1 }}
          valueLabelDisplay='auto'
          valueLabelFormat={value => `${value}px/s`}
        />

        <IconButton
          size='small'
          onClick={handleZoomIn}
          disabled={pxPerSec >= 1000}
        >
          <ZoomIn />
        </IconButton>

        <IconButton size='small' onClick={handleZoomReset}>
          <FitScreen />
        </IconButton>

        <Typography variant='caption' sx={{ ml: 1 }}>
          {pxPerSec}px/s
        </Typography>
      </Box>

      {/* Waveform Container - Fixed width with internal scrolling */}
      <Box
        sx={{
          position: 'relative',
          border: '1px solid #ddd',
          borderRadius: 1,
          width: '100%',
          maxWidth: '100%',
          overflow: 'hidden', // Hide overflow to prevent expansion
          touchAction: 'none', // Allow touch events for pinch zoom
          '&::-webkit-scrollbar': {
            height: '8px'
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f1f1f1',
            borderRadius: '4px'
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#c1c1c1',
            borderRadius: '4px',
            '&:hover': {
              backgroundColor: '#a8a8a8'
            }
          }
        }}
      >
        <Box
          ref={containerRef}
          sx={{
            width: '100%',
            minWidth: '100%',
            touchAction: 'none', // Allow touch events for pinch zoom
            userSelect: 'none', // Prevent text selection during touch
            WebkitUserSelect: 'none',
            MozUserSelect: 'none',
            msUserSelect: 'none'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onClick={() => {
            // Container clicked (debug info available in dev tools)
          }}
        />

        {/* Drag overlay for visual feedback */}
        {isDragging && dragStart && dragEnd && (
          <Box
            ref={dragOverlayRef}
            sx={{
              position: 'absolute',
              top: 0,
              left: Math.min(dragStart.x, dragEnd.x),
              width: Math.abs(dragEnd.x - dragStart.x),
              height: '100%',
              backgroundColor: 'rgba(0, 123, 255, 0.2)',
              border: '1px solid rgba(0, 123, 255, 0.5)',
              pointerEvents: 'none',
              zIndex: 10
            }}
          />
        )}
      </Box>
    </Box>
  )
}

AudioVisualizer.displayName = 'AudioVisualizer'
