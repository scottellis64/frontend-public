import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { ERelativePattern, GuitarState } from 'types'
import { ensureInstance } from '.'

export type SetERelativePatternAction = PayloadAction<{
  id: string
  pattern: ERelativePattern
}>

export const setERelativePattern: CaseReducer<
  GuitarState,
  SetERelativePatternAction
> = (state, action) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].eRelativePattern = action.payload.pattern
}
