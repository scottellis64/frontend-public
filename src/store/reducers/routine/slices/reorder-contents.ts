import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export type ReorderContentsAction = PayloadAction<{
  routineId: number
  contentIds: string[]
}>

export const reorderContents = (state: any, action: ReorderContentsAction) => {
  const { routineId, contentIds } = action.payload
  if (state.editingContents[routineId]) {
    // Reorder based on the new order
    const reordered = contentIds
      .map((id, index) => {
        const content = state.editingContents[routineId].find(
          (c: ResourceManifest<ResourceConfigManifest>) => c.id === id
        )
        return content ? { ...content, position: index } : null
      })
      .filter(Boolean) as ResourceManifest<ResourceConfigManifest>[]

    state.editingContents[routineId] = reordered
  }
}
