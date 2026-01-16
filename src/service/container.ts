import { container } from 'tsyringe'
import { AudioConfig, AUDIO_TOKENS } from './api'
import { TIME_STRETCH_TOKENS } from './api/time-stretch'
import { WebAudioService, ToneTimeStretchEngine } from './impl'

export function registerServices(config: { audio?: AudioConfig } = {}) {
  // Audio services
  container.register(AUDIO_TOKENS.AUDIO_CONFIG, {
    useValue: config.audio ?? {}
  })

  // Time stretch engine - using Tone.js for reliability and simplicity
  container.registerSingleton(
    TIME_STRETCH_TOKENS.TIME_STRETCH_ENGINE,
    ToneTimeStretchEngine
  )

  // Audio service (depends on time stretch engine)
  container.registerSingleton(AUDIO_TOKENS.AUDIO_SERVICE, WebAudioService)
}

// For testing/mocking
export function clearServices() {
  container.clearInstances()
}
