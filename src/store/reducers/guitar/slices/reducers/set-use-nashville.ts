import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { ensureInstance } from '.'
import { GuitarState } from 'types'

export type SetUseNashvilleAction = PayloadAction<{
  id: string
  useNashville: boolean
}>

export const setUseNashville: CaseReducer<
  GuitarState,
  SetUseNashvilleAction
> = (state, action) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].useNashville = action.payload.useNashville
}
