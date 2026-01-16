import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, ResourceConfigManifest } from '@fretstop/types'

export type UpdateRoutineResourceAction = PayloadAction<{
  routineId: number
  resourceId: number
  updates: Partial<ResourceManifest<ResourceConfigManifest>>
}>

export const updateRoutineResource = (
  state: any,
  action: UpdateRoutineResourceAction
) => {
  const { routineId, resourceId, updates } = action.payload

  // Update the resource in the routine.children array
  const routine = state.routines[routineId]
  if (routine && routine.children) {
    const childIndex = routine.children.findIndex(
      (child: any) => child.id === resourceId
    )
    if (childIndex !== -1) {
      routine.children[childIndex] = {
        ...routine.children[childIndex],
        ...updates
      }
    }
  }

  // Update the routineContents mapping
  const contents = state.routineContents[routineId]
  if (contents) {
    const contentIndex = contents.findIndex(
      (c: any) => c.id === String(resourceId)
    )
    if (contentIndex !== -1) {
      const content = contents[contentIndex]
      const updatedContent = {
        ...content,
        name: updates.name || content.name,
        description: updates.description || content.description
      }

      // Only update config if it's provided and has the correct structure
      if (updates.config && typeof updates.config === 'object') {
        updatedContent.config = updates.config as any
      }

      contents[contentIndex] = updatedContent
    }
  }
}
