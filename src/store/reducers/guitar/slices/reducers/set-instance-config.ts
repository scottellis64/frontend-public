import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { ensureInstance } from '.'
import { FretboardInstance, GuitarState } from 'types'

export type SetInstanceConfigAction = PayloadAction<{
  id: string
  config: Partial<FretboardInstance>
}>

export const setInstanceConfig: CaseReducer<
  GuitarState,
  SetInstanceConfigAction
> = (state, action) => {
  ensureInstance(state, action.payload.id)
  Object.assign(state.instances[action.payload.id], action.payload.config)
}
