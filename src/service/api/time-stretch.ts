export interface TimeStretchPlayer {
  start(
    time: number,
    offset?: number,
    regionBounds?: { start: number; end: number }
  ): void
  stop(): void
  connect(destination: any): TimeStretchPlayer
  disconnect(): void
  dispose(): void
  setPlaybackRate(rate: number): void
  onstop?: (() => void) | undefined
}

export interface TimeStretchEngine<T = any> {
  createPlayer(buffer: AudioBuffer): TimeStretchPlayer
  updateSettings?(settings: T): void
}

export const TIME_STRETCH_TOKENS = {
  TIME_STRETCH_ENGINE: 'TIME_STRETCH_ENGINE'
}
