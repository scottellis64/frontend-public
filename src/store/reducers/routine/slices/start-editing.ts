import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export interface StartEditingState {
  editingRoutineId: number | null
  editingContents: Record<number, ResourceManifest<ResourceConfigManifest>[]>
}

export const startEditing = (state: any, action: PayloadAction<number>) => {
  state.editingRoutineId = action.payload
  // Initialize editing contents from current state
  if (state.routineContents[action.payload]) {
    state.editingContents[action.payload] = [
      ...state.routineContents[action.payload]
    ]
  }
}
