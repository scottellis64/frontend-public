import { injectable } from 'tsyringe'
import * as Tone from 'tone'
import type { TimeStretchEngine, TimeStretchPlayer } from '../api'

class TonePlayer implements TimeStretchPlayer {
  constructor(private player: Tone.GrainPlayer) {}

  start(
    time: number,
    offset?: number,
    _regionBounds?: { start: number; end: number }
  ): void {
    // Tone.js GrainPlayer handles timing - just pass through the offset
    this.player.start(time, offset)
  }

  stop(): void {
    this.player.stop()
  }

  connect(destination: any): TimeStretchPlayer {
    this.player.connect(destination)
    return this
  }

  disconnect(): void {
    this.player.disconnect()
  }

  dispose(): void {
    this.player.dispose()
  }

  setPlaybackRate(rate: number): void {
    this.player.playbackRate = rate
  }

  set onstop(callback: (() => void) | undefined) {
    this.player.onstop = callback as any
  }

  get onstop(): (() => void) | undefined {
    return this.player.onstop as (() => void) | undefined
  }
}

@injectable()
export class ToneTimeStretchEngine implements TimeStretchEngine {
  createPlayer(buffer: AudioBuffer): TimeStretchPlayer {
    const player = new Tone.GrainPlayer(buffer)
    // Let Tone.js use its default grain settings
    return new TonePlayer(player)
  }
}
