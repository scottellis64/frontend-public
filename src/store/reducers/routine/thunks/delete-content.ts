import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { RoutineState } from 'types'
import { ResourceManifest } from '@fretstop/types'

export const deleteContent = createAsyncThunk(
  'routine/deleteContent',
  async (
    { contentId, resourceId }: { contentId: string; resourceId: number },
    { rejectWithValue }
  ) => {
    try {
      await API.del('fretstop', '/api/resources', {
        body: { resourceId: resourceId }
      })
      return { contentId, resourceId }
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to delete content'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addDeleteContentCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(deleteContent.fulfilled, (state, action) => {
    const { contentId, resourceId } = action.payload

    // Remove from routineContents
    Object.keys(state.routineContents).forEach(routineId => {
      const contents = state.routineContents[parseInt(routineId)]
      const contentIndex = contents.findIndex(
        (c: ResourceManifest) => c.id === contentId
      )
      if (contentIndex !== -1) {
        contents.splice(contentIndex, 1)
      }
    })

    // Remove from editingContents
    Object.keys(state.editingContents).forEach(routineId => {
      const contents = state.editingContents[parseInt(routineId)]
      if (contents) {
        const contentIndex = contents.findIndex(
          (c: ResourceManifest) => c.id === contentId
        )
        if (contentIndex !== -1) {
          contents.splice(contentIndex, 1)
        }
      }
    })

    // Remove from routine.children arrays (both direct children and section children)
    Object.keys(state.routines).forEach(routineId => {
      const routine = state.routines[parseInt(routineId)]
      if (routine.children) {
        // First check direct children
        const childIndex = routine.children.findIndex(
          (child: any) => child.id === resourceId
        )
        if (childIndex !== -1) {
          routine.children.splice(childIndex, 1)
        } else {
          // Check children within sections
          routine.children.forEach((section: any) => {
            if (section.children) {
              const sectionChildIndex = section.children.findIndex(
                (child: any) => child.id === resourceId
              )
              if (sectionChildIndex !== -1) {
                section.children.splice(sectionChildIndex, 1)

                // Also update the section in the routines map if it exists
                if (
                  state.routines[section.id] &&
                  state.routines[section.id].children
                ) {
                  const mapChildIndex = state.routines[
                    section.id
                  ].children!.findIndex((child: any) => child.id === resourceId)
                  if (mapChildIndex !== -1) {
                    state.routines[section.id].children!.splice(
                      mapChildIndex,
                      1
                    )
                  }
                }
              }
            }
          })
        }
      }
    })

    // Remove the resource from the routines map if it exists
    if (state.routines[resourceId]) {
      delete state.routines[resourceId]
    }
  })
}
