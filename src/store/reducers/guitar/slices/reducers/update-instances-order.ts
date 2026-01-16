import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { FretboardInstance, GuitarState } from 'types'

export type UpdateInstancesOrderAction = PayloadAction<
  Record<string, FretboardInstance>
>

export const updateInstancesOrder: CaseReducer<
  GuitarState,
  UpdateInstancesOrderAction
> = (state, action) => {
  state.instances = action.payload
}
