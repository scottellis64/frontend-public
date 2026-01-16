import { FretboardInstance, GuitarState } from 'types'

export const createDefaultInstance = (id: string): FretboardInstance => ({
  id,
  rootNote: 'C',
  displayType: 'scale',
  scaleType: 'major',
  arpeggioType: 'major',
  useNashville: true,
  showTriads: false,
  isArpeggio: false,
  cagedPattern: null,
  eRelativePattern: null,
  frets: 16,
  fretWidth: 2
})

export const ensureInstance = (state: GuitarState, id: string) => {
  if (!state.instances[id]) {
    state.instances[id] = createDefaultInstance(id)
  }
}

export * from './add-instance'
export * from './remove-instance'
export * from './set-arpeggio-type'
export * from './set-caged-pattern'
export * from './set-display-type'
export * from './set-e-relative-pattern'
export * from './set-fret-width'
export * from './set-frets'
export * from './set-instance-config'
export * from './set-is-dark-mode'
export * from './set-root-note-action'
export * from './set-scale-type'
export * from './set-use-nashville'
export * from './update-instances-order'
