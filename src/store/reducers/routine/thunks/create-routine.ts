import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { RoutineState } from 'types'
import { createDefaultSection } from './create-default-section'
import {
  ResourceInsertManifest,
  ResourceManifest,
  ResourceTypeName,
  RoutineConfig
} from '@fretstop/types'

export const createRoutine = createAsyncThunk(
  'routine/createRoutine',
  async (
    routine: ResourceInsertManifest<RoutineConfig>,
    { rejectWithValue, dispatch }
  ) => {
    try {
      // Create the main routine first
      const response = await API.post('fretstop', '/api/resources', {
        body: routine
      })

      // Extract the actual resource data from the API response
      const routineResponse = response.data || response

      // If this is a top-level routine (not a section), create a default "Routine Overview" section
      if (!routine.parent_id) {
        try {
          // Dispatch the createDefaultSection thunk with the original config
          await dispatch(
            createDefaultSection({
              routineId: routineResponse.id,
              originalConfig: routine.config
            })
          ).unwrap()
        } catch (sectionError) {
          console.error('Failed to create default section:', sectionError)
          // Don't fail the routine creation if section creation fails
        }
      }

      return routineResponse
    } catch (error) {
      console.error('createRoutine - Error creating routine:', error)
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to create routine'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addCreateRoutineCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(createRoutine.fulfilled, (state, action) => {
    const routine = action.payload as ResourceManifest<RoutineConfig>
    state.routines[routine.id] = routine

    // If this is a top-level routine, add it to the routineList
    if (!routine.parentId) {
      state.routineList.push(routine)
    }

    // If this routine has a parent, add it to the parent's children
    if (routine.parentId) {
      const parentRoutine = state.routines[routine.parentId]

      if (parentRoutine) {
        if (!parentRoutine.children) {
          parentRoutine.children = []
        }
        parentRoutine.children.push(routine)

        const isSection =
          routine.resourceType === ResourceTypeName.ROUTINE_SECTION

        if (!isSection && routine.config?.type) {
          // Add to routineContents for the parent routine
          if (!state.routineContents[routine.parentId]) {
            state.routineContents[routine.parentId] = []
          }
          state.routineContents[routine.parentId].push({
            id: String(routine.id),
            parentId: routine.parentId,
            resourceType: routine.resourceType,
            name: routine.name,
            description: routine.description || '',
            config: routine.config,
            tags: routine.tags || [],
            createdAt: routine.createdAt,
            updatedAt: routine.updatedAt
          })
        }
      }
    }
  })
}
