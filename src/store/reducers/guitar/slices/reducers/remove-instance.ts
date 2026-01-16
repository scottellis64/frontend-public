import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState } from 'types'

export type RemoveInstanceAction = PayloadAction<string>

export const removeInstance: CaseReducer<GuitarState, RemoveInstanceAction> = (
  state,
  action
) => {
  delete state.instances[action.payload]
}
