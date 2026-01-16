import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState } from 'types'
import { createDefaultInstance } from '.'

export type AddInstanceAction = PayloadAction<string>

export const addInstance: CaseReducer<GuitarState, AddInstanceAction> = (
  state,
  action
) => {
  if (!state.instances[action.payload]) {
    state.instances[action.payload] = createDefaultInstance(action.payload)
  }
}
