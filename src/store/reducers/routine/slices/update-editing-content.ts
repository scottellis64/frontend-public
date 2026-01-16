import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export type UpdateEditingContentAction = PayloadAction<{
  routineId: number
  contentId: string
  changes: Partial<ResourceManifest<ResourceConfigManifest>>
}>

export const updateEditingContent = (
  state: any,
  action: UpdateEditingContentAction
) => {
  const { routineId, contentId, changes } = action.payload
  if (!state.editingContents[routineId]) {
    state.editingContents[routineId] = []
  }

  const contentIndex = state.editingContents[routineId].findIndex(
    (c: ResourceManifest<ResourceConfigManifest>) => c.id === contentId
  )

  if (contentIndex !== -1) {
    state.editingContents[routineId][contentIndex] = {
      ...state.editingContents[routineId][contentIndex],
      ...changes
    }
  }
}
