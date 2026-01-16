import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { ensureInstance } from '.'
import { GuitarState } from 'types'

export type SetFretWidthAction = PayloadAction<{
  id: string
  fretWidth: number
}>

export const setFretWidth: CaseReducer<GuitarState, SetFretWidthAction> = (
  state,
  action
) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].fretWidth = action.payload.fretWidth
}
