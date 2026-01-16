import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState, ScaleType } from 'types'
import { ensureInstance } from '.'

export type SetScaleTypeAction = PayloadAction<{
  id: string
  type: ScaleType
}>

export const setScaleType: CaseReducer<GuitarState, SetScaleTypeAction> = (
  state,
  action
) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].scaleType = action.payload.type
}
