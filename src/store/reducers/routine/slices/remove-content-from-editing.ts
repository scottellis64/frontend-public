import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export type RemoveContentFromEditingAction = PayloadAction<{
  routineId: number
  contentId: string
}>

export const removeContentFromEditing = (
  state: any,
  action: RemoveContentFromEditingAction
) => {
  const { routineId, contentId } = action.payload
  if (state.editingContents[routineId]) {
    state.editingContents[routineId] = state.editingContents[routineId].filter(
      (c: ResourceManifest<ResourceConfigManifest>) =>
        c.id.toString() !== contentId
    )
  }
}
