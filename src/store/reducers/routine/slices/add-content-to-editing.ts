import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export type AddContentToEditingAction = PayloadAction<{
  routineId: number
  content: ResourceManifest<ResourceConfigManifest>
}>

export const addContentToEditing = (
  state: any,
  action: AddContentToEditingAction
) => {
  const { routineId, content } = action.payload
  if (!state.editingContents[routineId]) {
    state.editingContents[routineId] = []
  }
  state.editingContents[routineId].push(content)
}
