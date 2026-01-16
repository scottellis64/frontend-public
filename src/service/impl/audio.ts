import { injectable, inject } from 'tsyringe'
import * as Tone from 'tone'
import type {
  AudioState,
  AudioControls,
  AudioTrack,
  AudioTrackMetadata
} from 'types'
import { AUDIO_TOKENS, TIME_STRETCH_TOKENS } from '../api'
import type {
  AudioConfig,
  AudioService,
  TimeStretchEngine,
  TimeStretchPlayer
} from '../api'
import {
  store,
  initializePlayback,
  loadRegionsFromStorage,
  setPlaying,
  setCurrentTime,
  setSpeed,
  setVolume,
  addTrack,
  removeTrack,
  setTrackVolume,
  addRegion,
  removeRegion,
  setRegionLoop,
  updateRegion,
  updateRegionLabel,
  setActiveRegion,
  selectAudioPlayback
} from 'store'
import { saveRegionsToStorage } from 'utils'

@injectable()
export class WebAudioService implements AudioService {
  private audioContext!: AudioContext
  private audioNodes: Map<
    string,
    {
      player: TimeStretchPlayer
      gainNode: Tone.Gain
      analyzer: Tone.Analyser
      trackVolume: number
    }
  > = new Map()

  // Store AudioBuffers separately from Redux state
  private audioBuffers: Map<string, AudioBuffer> = new Map()

  // For visualization
  private analyzerDataArray?: Uint8Array
  private rafId?: number

  private timerId?: number
  private startTime?: number
  private pausedAt: number = 0
  private isDestroyed = false
  private currentAudioId?: string
  private lastStoredPosition?: number
  private activeAudioId?: string

  // Region positioning
  private regionStartTime?: number
  private regionPausedAt: number = 0

  // For debounced speed changes
  private speedChangeTimeout?: NodeJS.Timeout
  private lastAppliedSpeed?: number
  private isSpeedChanging = false

  // Persist position across refreshes
  private getStoredPosition(audioId: string): number {
    try {
      const stored = localStorage.getItem(`audio_position_${audioId}`)
      return stored ? parseFloat(stored) : 0
    } catch {
      return 0
    }
  }

  private storePosition(audioId: string, position: number): void {
    try {
      localStorage.setItem(`audio_position_${audioId}`, position.toString())
    } catch {
      // Ignore localStorage errors
    }
  }

  private getReduxState(audioId: string): AudioState | undefined {
    const playback = selectAudioPlayback(store.getState(), audioId)
    if (!playback) return undefined

    return {
      isPlaying: playback.isPlaying,
      currentTime: playback.currentTime,
      duration: playback.duration,
      speed: playback.speed,
      volume: playback.volume,
      tracks: new Map(Object.entries(playback.tracks)),
      regions: new Map(Object.entries(playback.regions)),
      activeRegionId: playback.activeRegionId
    }
  }

  private notifyStateChange(audioId: string): void {
    const state = this.getReduxState(audioId)
    if (state && this.onStateChange) {
      this.onStateChange(audioId, state)
    }
  }

  private saveRegionsToStorage(audioId: string): void {
    const state = this.getReduxState(audioId)
    if (state) {
      const regions = Array.from(state.regions.values())
      saveRegionsToStorage(audioId, regions)
    }
  }

  private updatePlaybackTime = (): void => {
    if (!this.currentAudioId || !this.audioContext || this.isDestroyed) {
      return
    }

    const state = this.getReduxState(this.currentAudioId)
    if (!state?.isPlaying) {
      return
    }

    try {
      // Check if context is in a valid state
      if (!this.checkAudioContextState()) {
        console.warn('🎵 AudioContext not in valid state, calling stop():', {
          audioContextState: this.audioContext?.state,
          currentTime: this.audioContext?.currentTime
        })
        this.getControls(this.currentAudioId)?.stop()
        return
      }

      // Calculate the current playback time
      // Tone.js GrainPlayer does NOT auto-adjust timing - it only changes audio playback rate
      // So we MUST multiply by speed to get correct content position
      let currentTime: number

      if (state.activeRegionId && this.regionStartTime !== undefined) {
        // Region playback: track position within region, convert to absolute
        const regionElapsed = this.startTime
          ? (Tone.getContext().currentTime - this.startTime) *
            (state.speed || 1)
          : 0
        currentTime = this.regionStartTime + this.regionPausedAt + regionElapsed
      } else {
        // Full track playback
        currentTime = this.startTime
          ? this.pausedAt +
            (Tone.getContext().currentTime - this.startTime) *
              (state.speed || 1)
          : this.pausedAt
      }

      store.dispatch(
        setCurrentTime({ audioId: this.currentAudioId, currentTime })
      )

      // Store position in localStorage for persistence across refreshes (throttled to avoid excessive writes)
      if (
        this.lastStoredPosition === undefined ||
        Math.floor(currentTime) !== Math.floor(this.lastStoredPosition)
      ) {
        this.storePosition(this.currentAudioId, currentTime)
        this.lastStoredPosition = currentTime
      }

      this.notifyStateChange(this.currentAudioId)

      // Check if we've reached the end of the audio
      if (currentTime >= state.duration) {
        this.getControls(this.currentAudioId)?.stop()
        return
      }

      // Check if we've reached the end of the active region
      if (state.activeRegionId) {
        const activeRegion = state.regions.get(state.activeRegionId)
        if (activeRegion) {
          // console.log(
          //   `🎵 Region check: currentTime=${currentTime.toFixed(2)}, region.end=${activeRegion.end.toFixed(2)}, speed=${state.speed}, startTime=${this.startTime?.toFixed(2)}`
          // )
          if (currentTime >= activeRegion.end) {
            // Always loop when playing a region (since we auto-enable looping)
            console.log('🎵 WebAudio Service: Region loop detected', {
              currentTime: currentTime.toFixed(2),
              regionStart: activeRegion.start.toFixed(2),
              regionEnd: activeRegion.end.toFixed(2),
              pausedAt: this.pausedAt.toFixed(2),
              speed: (state.speed || 1).toFixed(2),
              elapsedWallClock:
                (
                  (this.audioContext.currentTime - this.startTime!) *
                  1000
                ).toFixed(0) + 'ms',
              elapsedContent:
                (
                  (this.audioContext.currentTime - this.startTime!) *
                  (state.speed || 1) *
                  1000
                ).toFixed(0) + 'ms'
            })

            const controls = this.getControls(this.currentAudioId)
            if (controls) {
              // Stop current playback first to ensure clean restart
              controls.pause()

              // Properly reset to region start for looping
              this.pausedAt = activeRegion.start
              this.regionPausedAt = 0

              // Reset startTime to current audio context time to ensure correct timing calculation
              this.startTime = Tone.getContext().currentTime

              // Update Redux state to reflect the new position
              store.dispatch(
                setCurrentTime({
                  audioId: this.currentAudioId!,
                  currentTime: activeRegion.start
                })
              )

              // Store the new position
              this.storePosition(this.currentAudioId!, activeRegion.start)

              // Restart playback from region start
              controls.play()
            }
            return
          }
        }
      }

      // Use both requestAnimationFrame for smooth UI updates and setInterval for reliable timing
      // when tab is not focused
      this.rafId = requestAnimationFrame(this.updatePlaybackTime)

      // Also use setInterval as a backup to ensure looping continues when tab loses focus
      if (!this.timerId) {
        this.timerId = window.setInterval(() => {
          if (!this.currentAudioId || !this.audioContext || this.isDestroyed) {
            return
          }

          const state = this.getReduxState(this.currentAudioId)
          if (!state?.isPlaying) {
            return
          }

          // Only handle looping logic here, let requestAnimationFrame handle the rest
          if (state.activeRegionId) {
            const activeRegion = state.regions.get(state.activeRegionId)
            if (activeRegion) {
              // Use same time calculation as main check (with speed multiplication)
              const currentTime = this.startTime
                ? this.pausedAt +
                  (this.audioContext.currentTime - this.startTime) *
                    (state.speed || 1)
                : this.pausedAt

              if (currentTime >= activeRegion.end) {
                console.log(
                  `🎵 Interval: Looping region by seeking to ${activeRegion.start}`
                )

                const controls = this.getControls(this.currentAudioId)
                if (controls) {
                  // Stop current playback first to ensure clean restart
                  controls.pause()

                  // Properly reset to region start for looping
                  this.pausedAt = activeRegion.start
                  this.regionPausedAt = 0

                  // Reset startTime to current audio context time to ensure correct timing calculation
                  this.startTime = Tone.getContext().currentTime

                  // Update Redux state to reflect the new position
                  store.dispatch(
                    setCurrentTime({
                      audioId: this.currentAudioId!,
                      currentTime: activeRegion.start
                    })
                  )

                  // Store the new position
                  this.storePosition(this.currentAudioId!, activeRegion.start)

                  // Restart playback from region start
                  controls.play()
                }
              }
            }
          }
        }, 100) // Check every 100ms
      }
    } catch (error) {
      console.error('🎵 Error updating playback time, calling stop():', error)
      this.getControls(this.currentAudioId)?.stop()
    }
  }

  private async setupAudioNodes(audioId: string, trackId: string) {
    const buffer = this.audioBuffers.get(trackId)
    if (!buffer) {
      console.error('No audio buffer found for track:', trackId)
      return
    }
    try {
      // Ensure AudioContext is in a good state
      if (!this.audioContext || this.audioContext.state === 'closed') {
        const recovered = await this.recoverAudioContext()
        if (!recovered) {
          console.error('AudioContext not available and recovery failed')
          return
        }
      }

      // Ensure context is running
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }

      // Clean up existing nodes if they exist (but skip if already cleaned)
      if (this.audioNodes.has(trackId)) {
        await this.cleanupAudioNodes(trackId)
      }

      // Validate buffer
      if (!buffer || buffer.length === 0) {
        console.error('Invalid audio buffer provided')
        return
      }

      const state = this.getReduxState(audioId)
      if (!state) {
        console.error('No Redux state found for audioId:', audioId)
        return
      }

      // Create time stretch player using injected engine
      const player = this.timeStretchEngine.createPlayer(buffer)
      console.log(
        '🎵 WebAudio Service: Setting playback rate to',
        state.speed.toFixed(2),
        'for track',
        trackId
      )
      player.setPlaybackRate(state.speed)

      // Create gain node
      const gainNode = new Tone.Gain()
      const track = state.tracks.get(trackId)
      const trackVolume = track?.volume ?? 1

      // Apply volume
      const clampedVolume = Math.max(0, Math.min(1, state.volume * trackVolume))
      gainNode.gain.value = clampedVolume

      // Create analyzer for visualization
      const analyzer = new Tone.Analyser('fft', 2048)

      // Initialize analyzer data array for Tone.js analyzer (2048 FFT size = 1024 bins)
      if (!this.analyzerDataArray || this.analyzerDataArray.length !== 1024) {
        this.analyzerDataArray = new Uint8Array(1024)
      }

      // Connect the Tone.js chain
      player.connect(gainNode)
      gainNode.connect(analyzer)
      gainNode.toDestination()

      // Add error handlers
      player.onstop = () => {
        this.cleanupAudioNodes(trackId)
      }

      // Store the nodes
      this.audioNodes.set(trackId, {
        player,
        gainNode,
        analyzer,
        trackVolume
      })
    } catch (error) {
      console.error('Error setting up audio nodes:', error)
      // Clean up any partially created nodes
      await this.cleanupAudioNodes(trackId)
      throw error
    }
  }

  private updatePlaybackSpeed(speed: number, audioId?: string) {
    if (Tone.getContext().state !== 'running') {
      return
    }

    const clampedSpeed = Math.max(0.25, Math.min(1.5, speed)) // Clamp speed from 1/4x to 1.5x

    // If audio is currently playing, use immediate pause/resume approach
    if (
      audioId &&
      this.currentAudioId === audioId &&
      this.startTime !== undefined
    ) {
      // Skip if speed hasn't changed
      if (this.lastAppliedSpeed === clampedSpeed) {
        return
      }

      // Simple approach: just pause and resume immediately
      console.log('🎵 Speed change during playback:', {
        from: this.lastAppliedSpeed,
        to: clampedSpeed
      })

      // Update Redux state immediately
      store.dispatch(setSpeed({ audioId, speed: clampedSpeed }))
      this.lastAppliedSpeed = clampedSpeed

      // Manual pause/play to control timing properly
      const controls = this.getControls(audioId)
      const state = this.getReduxState(audioId)
      if (state && controls) {
        // Calculate current position accounting for speed
        const currentElapsedTime = this.startTime
          ? (Tone.getContext().currentTime - this.startTime) *
            (this.lastAppliedSpeed || 1)
          : 0

        const currentPosition = this.pausedAt + currentElapsedTime

        // Get current region info if we're playing a region
        const activeRegion = state.activeRegionId
          ? state.regions.get(state.activeRegionId)
          : undefined

        console.log(
          `🎵 Speed change: pausedAt=${this.pausedAt.toFixed(2)}, currentElapsedTime=${currentElapsedTime.toFixed(2)}, currentPosition=${currentPosition.toFixed(2)}${activeRegion ? `, region=${activeRegion.start.toFixed(2)}-${activeRegion.end.toFixed(2)}` : ''}`
        )

        // Speed change in progress - prevent UI flicker
        this.isSpeedChanging = true

        // Pause
        controls.pause()

        // Resume after small delay with corrected position
        setTimeout(() => {
          // For region playback, ensure we don't seek outside region bounds
          let seekPosition = currentPosition
          if (activeRegion) {
            // Clamp position to region bounds
            seekPosition = Math.max(
              activeRegion.start,
              Math.min(activeRegion.end, currentPosition)
            )
          }

          console.log(`🎵 Seeking to ${seekPosition.toFixed(2)} and playing`)
          controls.seek(seekPosition)
          controls.play()

          // Speed change complete
          this.isSpeedChanging = false
        }, 50)
      }
      return
    }

    // For stopped/uninitialized audio, set the playback rate directly
    this.audioNodes.forEach(({ player }) => {
      try {
        player.setPlaybackRate(clampedSpeed)
      } catch (error) {
        console.error('Error setting playback speed:', error)
      }
    })

    // Track the applied speed
    this.lastAppliedSpeed = clampedSpeed
  }

  private updateTrackVolume(
    audioId: string,
    trackId: string,
    volume: number,
    immediate = false
  ) {
    if (Tone.getContext().state !== 'running') {
      return
    }

    const state = this.getReduxState(audioId)
    if (!state) return

    const nodes = this.audioNodes.get(trackId)
    if (nodes) {
      try {
        const { gainNode } = nodes
        const clampedVolume = Math.max(0.001, Math.min(1, volume))
        const targetVolume = clampedVolume * state.volume

        if (immediate) {
          gainNode.gain.value = targetVolume
        } else {
          gainNode.gain.setValueAtTime(
            targetVolume,
            Tone.getContext().currentTime + 0.1
          )
        }

        // Update stored track volume
        this.audioNodes.set(trackId, { ...nodes, trackVolume: clampedVolume })
      } catch (error) {
        console.error('Error updating track volume:', error)
      }
    }
  }

  private updateMasterVolume(volume: number, immediate = false) {
    if (Tone.getContext().state !== 'running') {
      return
    }

    const clampedVolume = Math.max(0.001, Math.min(1, volume))

    this.audioNodes.forEach(nodes => {
      try {
        const { gainNode, trackVolume } = nodes
        const targetVolume = clampedVolume * trackVolume

        if (immediate) {
          gainNode.gain.value = targetVolume
        } else {
          gainNode.gain.setValueAtTime(
            targetVolume,
            Tone.getContext().currentTime + 0.1
          )
        }
      } catch (error) {
        console.error('Error updating master volume:', error)
      }
    })
  }

  private async cleanupAudioNodes(trackId: string) {
    const nodes = this.audioNodes.get(trackId)
    if (nodes) {
      try {
        // Stop player if it's playing
        nodes.player.stop()

        // Dispose of Tone.js nodes
        try {
          nodes.player.dispose()
        } catch (err) {
          console.debug('Error disposing player:', err)
        }

        try {
          nodes.gainNode.dispose()
        } catch (err) {
          console.debug('Error disposing gain node:', err)
        }

        try {
          nodes.analyzer.dispose()
        } catch (err) {
          console.debug('Error disposing analyzer:', err)
        }

        // Clear visualization data
        if (this.analyzerDataArray) {
          this.analyzerDataArray.fill(0)
        }
      } catch (err) {
        console.error('Error during node cleanup:', err)
      } finally {
        this.audioNodes.delete(trackId)
      }
    }
  }

  constructor(
    @inject(AUDIO_TOKENS.AUDIO_CONFIG) private config: AudioConfig = {},
    @inject(TIME_STRETCH_TOKENS.TIME_STRETCH_ENGINE)
    private timeStretchEngine: TimeStretchEngine
  ) {
    this.setupAudioContextErrorHandling()
  }

  private setupAudioContextErrorHandling() {
    // Listen for audio context state changes and errors
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        // Save current position before page unload
        if (this.currentAudioId) {
          const state = this.getReduxState(this.currentAudioId)
          if (state) {
            this.storePosition(this.currentAudioId, state.currentTime)
          }
        }
        this.cleanup()
      })
    }
  }

  private checkAudioContextState(): boolean {
    if (!this.audioContext) {
      console.warn('🎵 checkAudioContextState: No audioContext')
      return false
    }

    const state = this.audioContext.state
    if (state === 'suspended' || state === 'closed') {
      console.warn(`🎵 AudioContext in ${state} state, attempting recovery`)
      return false
    }
    return true
  }

  private async recoverAudioContext(): Promise<boolean> {
    try {
      if (!this.audioContext || this.audioContext.state === 'closed') {
        this.audioContext = new AudioContext({
          sampleRate: this.config.sampleRate
        })
        this.addStateChangeListener()
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }

      return this.audioContext.state === 'running'
    } catch (error) {
      console.error('Failed to recover AudioContext:', error)
      return false
    }
  }

  private addStateChangeListener() {
    if ('addEventListener' in this.audioContext) {
      this.audioContext.addEventListener('statechange', () => {
        if (this.audioContext.state === 'suspended') {
          this.recoverAudioContext()
        }
      })
    }
  }

  async initialize(): Promise<void> {
    // Don't create AudioContext during initialization to avoid autoplay policy issues
    // AudioContext will be created on first user interaction (play button)
  }

  private async initializeTone(): Promise<boolean> {
    try {
      if (Tone.getContext().state !== 'running') {
        await Tone.start()
      }

      // Use Tone's raw AudioContext for compatibility
      this.audioContext = Tone.getContext().rawContext as AudioContext

      return true
    } catch (error) {
      console.error('Failed to initialize Tone.js:', error)
      return false
    }
  }

  cleanup(): void {
    this.isDestroyed = true

    // Cancel animation frame
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = undefined
    }

    // Clear timer
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = undefined
    }

    // Clear speed change timeout
    if (this.speedChangeTimeout) {
      clearTimeout(this.speedChangeTimeout)
      this.speedChangeTimeout = undefined
    }

    // Clean up all audio nodes
    this.audioNodes.forEach((_, trackId) => {
      this.cleanupAudioNodes(trackId)
    })
    this.audioNodes.clear()

    // Clear audio buffers
    this.audioBuffers.clear()

    // Close audio context
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(console.error)
    }
  }

  async loadAudio(url: string): Promise<AudioBuffer> {
    // For visualization, we don't need AudioContext - just fetch the audio data
    const response = await fetch(url)
    const arrayBuffer = await response.arrayBuffer()

    // Create a temporary AudioContext just for decoding, then close it
    const tempContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)()
    try {
      const audioBuffer = await tempContext.decodeAudioData(arrayBuffer)
      return audioBuffer
    } finally {
      // Close the temporary context to avoid autoplay issues
      tempContext.close().catch(console.error)
    }
  }

  getAudioContext(): AudioContext | undefined {
    return this.audioContext
  }

  getState(audioId: string): AudioState | undefined {
    return this.getReduxState(audioId)
  }

  private createControls(audioId: string): AudioControls {
    return {
      play: async () => {
        const state = this.getReduxState(audioId)
        if (!state || this.isDestroyed) return

        // Allow play during speed changes, otherwise check isPlaying
        if (!this.isSpeedChanging && state.isPlaying) return

        // Set playing state immediately to prevent race conditions
        store.dispatch(setPlaying({ audioId, isPlaying: true }))
        this.notifyStateChange(audioId)

        try {
          // Ensure AudioContext is available and in good state
          if (!this.audioContext || !this.checkAudioContextState()) {
            const recovered = await this.recoverAudioContext()
            if (!recovered) {
              console.error(
                'Failed to recover AudioContext, cannot start playback'
              )
              // Revert playing state if recovery fails
              store.dispatch(setPlaying({ audioId, isPlaying: false }))
              this.notifyStateChange(audioId)
              return
            }
          }

          this.currentAudioId = audioId

          // Start playback for all tracks
          await Promise.all(
            Array.from(state.tracks.entries()).map(async ([trackId]) => {
              try {
                await this.setupAudioNodes(audioId, trackId)
                const nodes = this.audioNodes.get(trackId)
                if (nodes) {
                  const { player } = nodes
                  // Get current region bounds for intelligent buffer processing
                  const state = this.getReduxState(audioId)
                  const regionBounds =
                    state?.activeRegionId &&
                    state.regions.get(state.activeRegionId)
                      ? {
                          start: state.regions.get(state.activeRegionId)!.start,
                          end: state.regions.get(state.activeRegionId)!.end
                        }
                      : undefined

                  // For region playback, always start from region start
                  // Tone.js handles the region start offset, our timing calc handles position within region
                  let playerOffset = this.pausedAt
                  if (regionBounds && this.regionStartTime !== undefined) {
                    // Always start from region start for Tone.js
                    playerOffset = this.regionStartTime
                  }

                  console.log('🎵 WebAudio Service: Starting player', {
                    pausedAt: this.pausedAt.toFixed(2),
                    regionStartTime: this.regionStartTime?.toFixed(2),
                    regionPausedAt: this.regionPausedAt.toFixed(2),
                    playerOffset: playerOffset.toFixed(2),
                    toneNow: Tone.now().toFixed(2),
                    trackId,
                    regionBounds: regionBounds
                      ? `${regionBounds.start.toFixed(2)}-${regionBounds.end.toFixed(2)}`
                      : 'none'
                  })
                  player.start(Tone.now(), playerOffset, regionBounds) // Use calculated offset
                }
              } catch (error) {
                console.error(`Error setting up track ${trackId}:`, error)
                // Continue with other tracks even if one fails
              }
            })
          )

          this.startTime = Tone.getContext().currentTime
          this.updatePlaybackTime()
        } catch (error) {
          console.error('🎵 Error starting playback, calling stop():', error)
          // Try to recover from the error by stopping, which will also reset the state
          this.getControls(audioId)?.stop()
        }
      },
      pause: (options?: { updatePausedAt?: boolean }) => {
        const state = this.getReduxState(audioId)
        if (!state || !state.isPlaying) {
          return
        }

        // Stop all tracks
        state.tracks.forEach((_track, trackId) => {
          this.cleanupAudioNodes(trackId)
        })

        const updatePausedAt = options?.updatePausedAt ?? true

        // Update timing
        if (this.startTime && updatePausedAt) {
          const currentTime =
            Tone.getContext().currentTime - this.startTime + this.pausedAt
          this.pausedAt = currentTime
        }
        this.startTime = undefined

        // Cancel animation frame
        if (this.rafId) {
          cancelAnimationFrame(this.rafId)
          this.rafId = undefined
        }

        // Clear timer
        if (this.timerId) {
          clearInterval(this.timerId)
          this.timerId = undefined
        }

        // Store the current position when pausing
        if (updatePausedAt) {
          this.storePosition(audioId, this.pausedAt)
        }

        // Don't update UI state during speed changes to prevent flickering
        if (!this.isSpeedChanging) {
          store.dispatch(setPlaying({ audioId, isPlaying: false }))
          this.notifyStateChange(audioId)
        }
      },
      stop: () => {
        const state = this.getReduxState(audioId)
        if (!state) return

        // Stop all tracks
        state.tracks.forEach((_track, trackId) => {
          this.cleanupAudioNodes(trackId)
        })

        // Reset timing
        this.startTime = undefined
        this.pausedAt = 0
        this.regionStartTime = undefined
        this.regionPausedAt = 0

        // Cancel animation frame
        if (this.rafId) {
          cancelAnimationFrame(this.rafId)
          this.rafId = undefined
        }

        // Clear timer
        if (this.timerId) {
          clearInterval(this.timerId)
          this.timerId = undefined
        }

        store.dispatch(setPlaying({ audioId, isPlaying: false }))
        store.dispatch(setCurrentTime({ audioId, currentTime: 0 }))

        // Clear stored position when stopping
        this.storePosition(audioId, 0)

        this.notifyStateChange(audioId)
      },
      seek: (time: number) => {
        const state = this.getReduxState(audioId)
        if (!state) return

        const wasPlaying = state.isPlaying

        // Stop current playback
        if (wasPlaying) {
          this.getControls(audioId)?.pause({ updatePausedAt: false })
        }

        // Update timing
        console.log('🎵 WebAudio Service: Seek called', {
          oldPausedAt: this.pausedAt.toFixed(2),
          newPausedAt: time.toFixed(2),
          wasPlaying,
          activeRegionId: state.activeRegionId,
          regionStartTime: this.regionStartTime?.toFixed(2)
        })

        this.pausedAt = time

        // If we're in a region, update region-relative position
        if (state.activeRegionId && this.regionStartTime !== undefined) {
          this.regionPausedAt = time - this.regionStartTime
          console.log(
            '🎵 Updated regionPausedAt to:',
            this.regionPausedAt.toFixed(2)
          )
        }

        store.dispatch(setCurrentTime({ audioId, currentTime: time }))

        // Store position in localStorage for persistence across refreshes
        this.storePosition(audioId, time)

        this.notifyStateChange(audioId)

        // Resume playback if it was playing
        if (wasPlaying) {
          this.getControls(audioId)?.play()
        }
      },
      setSpeed: (speed: number) => {
        // Update playback rate for all active sources
        this.updatePlaybackSpeed(speed, audioId)
        store.dispatch(setSpeed({ audioId, speed }))
        this.notifyStateChange(audioId)

        // Adjust current time to account for speed change
        if (this.startTime) {
          const state = this.getReduxState(audioId)
          if (state) {
            const elapsed =
              (this.audioContext.currentTime - this.startTime) * state.speed
            this.startTime = Tone.getContext().currentTime - elapsed / speed
          }
        }
      },
      setVolume: (volume: number) => {
        this.updateMasterVolume(volume)
        store.dispatch(setVolume({ audioId, volume }))
        this.notifyStateChange(audioId)
      },
      setTrackVolume: (trackId: string, volume: number) => {
        this.updateTrackVolume(audioId, trackId, volume)
        store.dispatch(setTrackVolume({ audioId, trackId, volume }))
        this.notifyStateChange(audioId)
      },
      getTrackVolume: (trackId: string) => {
        const nodes = this.audioNodes.get(trackId)
        return nodes?.trackVolume ?? 1
      },
      getVisualizationData: () => {
        // Return the first analyzer's data as we're treating all tracks as a single output for now
        if (!this.audioContext || this.audioContext.state !== 'running') {
          return null
        }
        const firstNode = Array.from(this.audioNodes.values())[0]
        if (firstNode?.analyzer) {
          // Tone.js analyzer returns Float32Array, convert to Uint8Array
          const data = firstNode.analyzer.getValue()
          const result = new Uint8Array(data.length)
          result.set(data.map(v => Math.abs(v as number) * 255))
          return result
        }
        return null
      },
      addTrack: async (track: AudioTrack) => {
        try {
          // Initialize Tone.js on first track
          if (!this.audioContext) {
            const toneReady = await this.initializeTone()
            if (!toneReady) {
              throw new Error('Failed to initialize Tone.js')
            }
          }

          // Validate buffer before proceeding
          if (!track.buffer || track.buffer.length === 0) {
            throw new Error('Invalid or empty audio buffer')
          }

          // Store the audio buffer first and verify it's stored
          this.audioBuffers.set(track.id, track.buffer)
          const storedBuffer = this.audioBuffers.get(track.id)
          if (!storedBuffer) {
            throw new Error('Failed to store audio buffer')
          }

          // Create serializable track metadata for Redux
          const trackMetadata: AudioTrackMetadata = {
            id: track.id,
            type: track.type,
            duration: track.buffer.duration,
            volume: track.volume,
            metadata: track.metadata
          }

          // Restore position from localStorage first
          const storedPosition = this.getStoredPosition(audioId)
          this.pausedAt = storedPosition

          // Initialize playback state if it doesn't exist
          const state = this.getReduxState(audioId)
          if (!state) {
            store.dispatch(
              initializePlayback({
                audioId,
                duration: track.buffer.duration,
                currentTime: storedPosition
              })
            )
            // Load regions from localStorage after initializing playback
            store.dispatch(loadRegionsFromStorage({ audioId }))
          } else if (storedPosition > 0) {
            // State exists, always restore the position from localStorage when loading a track
            store.dispatch(
              setCurrentTime({ audioId, currentTime: storedPosition })
            )
          }

          // Only update Redux state after buffer is confirmed stored
          store.dispatch(addTrack({ audioId, track: trackMetadata }))
          this.notifyStateChange(audioId)
        } catch (error) {
          console.error('🎵 AudioService - Error adding track:', error)
          // Clean up if there was an error
          this.audioBuffers.delete(track.id)
          throw error
        }
      },
      removeTrack: (trackId: string) => {
        // Remove audio buffer from service storage
        this.audioBuffers.delete(trackId)
        store.dispatch(removeTrack({ audioId, trackId }))
        this.notifyStateChange(audioId)
      },

      // Region controls
      addRegion: region => {
        const id = crypto.randomUUID()
        const newRegion = {
          ...region,
          id,
          loop: region.loop ?? false
        }
        store.dispatch(addRegion({ audioId, region: newRegion }))
        this.saveRegionsToStorage(audioId)
        this.notifyStateChange(audioId)
        return newRegion.id
      },

      removeRegion: regionId => {
        store.dispatch(removeRegion({ audioId, regionId }))
        this.saveRegionsToStorage(audioId)
        this.notifyStateChange(audioId)
      },

      updateRegion: (regionId, start, end) => {
        store.dispatch(updateRegion({ audioId, regionId, start, end }))
        this.saveRegionsToStorage(audioId)
        this.notifyStateChange(audioId)
      },

      updateRegionLabel: (regionId, label) => {
        store.dispatch(updateRegionLabel({ audioId, regionId, label }))
        this.saveRegionsToStorage(audioId)
        this.notifyStateChange(audioId)
      },

      getRegions: () => {
        const state = this.getReduxState(audioId)
        return state ? Array.from(state.regions.values()) : []
      },

      setRegionLoop: (regionId, loop) => {
        store.dispatch(setRegionLoop({ audioId, regionId, loop }))

        // Clear activeRegionId when loop is disabled
        if (!loop) {
          const state = this.getReduxState(audioId)
          if (state?.activeRegionId === regionId) {
            store.dispatch(setActiveRegion({ audioId, regionId: undefined }))
          }
        }

        this.saveRegionsToStorage(audioId)
        this.notifyStateChange(audioId)
        const updatedState = this.getReduxState(audioId)
        return updatedState?.regions.get(regionId)
      },

      playRegion: regionId => {
        const state = this.getReduxState(audioId)
        const region = state?.regions.get(regionId)
        if (region && state) {
          // Stop any current playback first
          if (state.isPlaying) {
            this.getControls(audioId)?.pause()
          }

          store.dispatch(setActiveRegion({ audioId, regionId }))
          // Automatically enable looping when playing a region
          if (!region.loop) {
            store.dispatch(setRegionLoop({ audioId, regionId, loop: true }))
          }

          console.log('🎵 Playing region:', {
            regionStart: region.start.toFixed(2),
            regionEnd: region.end.toFixed(2),
            regionDuration: (region.end - region.start).toFixed(2)
          })

          // Set region positioning variables
          this.regionStartTime = region.start
          this.regionPausedAt = 0 // Start at beginning of region
          this.pausedAt = region.start // Set absolute position to region start

          // Reset startTime to current audio context time for correct timing calculation
          this.startTime = Tone.getContext().currentTime

          // Update Redux state to reflect the new position
          store.dispatch(setCurrentTime({ audioId, currentTime: region.start }))

          // Store the new position
          this.storePosition(audioId, region.start)

          // Start playback
          this.getControls(audioId)?.play()
        }
      }
    }
  }

  getControls(audioId: string): AudioControls | undefined {
    // Pause any currently playing audio when switching to a different audioId
    if (this.activeAudioId && this.activeAudioId !== audioId) {
      const previousState = this.getReduxState(this.activeAudioId)
      if (previousState?.isPlaying) {
        this.getControls(this.activeAudioId)?.pause()
      }
    }

    // Set the new active audioId
    this.activeAudioId = audioId

    // Only restore position when controls are first accessed for this audioId
    // and we don't already have a currentAudioId set (indicating playback is active)
    if (!this.currentAudioId) {
      const storedPosition = this.getStoredPosition(audioId)
      if (storedPosition > 0) {
        this.pausedAt = storedPosition

        // Initialize playback state with restored position if it doesn't exist
        const state = this.getReduxState(audioId)
        if (!state) {
          // We need duration to initialize, but we don't have it yet
          // This will be handled in addTrack
        } else if (state.currentTime === 0) {
          store.dispatch(
            setCurrentTime({ audioId, currentTime: storedPosition })
          )
        }
      }
    }

    return this.createControls(audioId)
  }

  getAudioBuffer(trackId: string): AudioBuffer | undefined {
    return this.audioBuffers.get(trackId)
  }

  storeBuffer(trackId: string, buffer: AudioBuffer): void {
    this.audioBuffers.set(trackId, buffer)
  }

  onStateChange?: (audioId: string, state: AudioState) => void

  // Method to clear active audioId when component unmounts or becomes inactive
  clearActiveAudioId(audioId: string): void {
    if (this.activeAudioId === audioId) {
      // Pause the audio if it's currently playing
      const state = this.getReduxState(audioId)
      if (state?.isPlaying) {
        this.getControls(audioId)?.pause()
      }
      this.activeAudioId = undefined
    }
  }
}
