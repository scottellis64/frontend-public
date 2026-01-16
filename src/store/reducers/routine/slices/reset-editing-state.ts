import { PayloadAction } from '@reduxjs/toolkit'

export type ResetEditingStateAction = PayloadAction<number>

export const resetEditingState = (
  state: any,
  action: ResetEditingStateAction
) => {
  const routineId = action.payload
  if (state.routineContents[routineId]) {
    state.editingContents[routineId] = [...state.routineContents[routineId]]
  }
}
