import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState } from 'src/types/guitar-state-types'
import { ensureInstance } from '.'
import { CagedPattern } from 'src/types/fretboard-types'

export type SetCagedPatternAction = PayloadAction<{
  id: string
  pattern: CagedPattern
}>

export const setCagedPattern: CaseReducer<
  GuitarState,
  SetCagedPatternAction
> = (state, action) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].cagedPattern = action.payload.pattern
}
