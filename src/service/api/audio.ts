import type { AudioState, AudioControls } from 'types'

export interface AudioConfig {
  bufferSize?: number
  sampleRate?: number
}

export interface AudioService {
  initialize(): Promise<void>
  cleanup(): void
  loadAudio(url: string): Promise<AudioBuffer>
  getAudioContext(): AudioContext | undefined
  getState(audioId: string): AudioState | undefined
  getControls(audioId: string): AudioControls | undefined
  getAudioBuffer(trackId: string): AudioBuffer | undefined
  storeBuffer(trackId: string, buffer: AudioBuffer): void
  clearActiveAudioId(audioId: string): void
  onStateChange?: (audioId: string, state: AudioState) => void
}

export const AUDIO_TOKENS = {
  AUDIO_SERVICE: 'AUDIO_SERVICE',
  AUDIO_CONFIG: 'AUDIO_CONFIG'
}
