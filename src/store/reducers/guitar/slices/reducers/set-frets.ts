import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { ensureInstance } from '.'
import { GuitarState } from 'types'

export type SetFretsAction = PayloadAction<{ id: string; frets: number }>

export const setFrets: CaseReducer<GuitarState, SetFretsAction> = (
  state,
  action
) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].frets = action.payload.frets
}
