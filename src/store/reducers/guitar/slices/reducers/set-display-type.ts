import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { DisplayType, GuitarState } from 'types'
import { ensureInstance } from '.'

export type SetDisplayTypeAction = PayloadAction<{
  id: string
  type: DisplayType
}>

export const setDisplayType: CaseReducer<GuitarState, SetDisplayTypeAction> = (
  state,
  action
) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].displayType = action.payload.type
}
