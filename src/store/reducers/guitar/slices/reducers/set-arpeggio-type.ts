import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState, ArpeggioType } from 'types'
import { ensureInstance } from '.'

export type SetArpeggioTypeAction = PayloadAction<{
  id: string
  type: ArpeggioType
}>

export const setArpeggioType: CaseReducer<
  GuitarState,
  SetArpeggioTypeAction
> = (state, action) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].arpeggioType = action.payload.type
}
