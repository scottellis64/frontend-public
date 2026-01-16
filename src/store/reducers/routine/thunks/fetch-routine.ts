import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import {
  ResourceConfigManifest,
  ResourceManifest,
  ResourceTypeName
} from '@fretstop/types'
import { RoutineState } from 'types'
import { findDefaultSection } from '../utils'

export const fetchRoutine = createAsyncThunk(
  'routine/fetchRoutine',
  async (routineId: number, { rejectWithValue }) => {
    try {
      const response = await API.get(
        'fretstop',
        `/api/resources/${routineId}`,
        {}
      )
      return response
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch routine'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addFetchRoutineCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder
    .addCase(fetchRoutine.pending, state => {
      state.loading = true
      state.error = null
    })
    .addCase(fetchRoutine.fulfilled, (state, action) => {
      state.loading = false
      const routine = action.payload

      // Store the routine in state
      state.routines[routine.id] = routine

      // Also store all sections (children) in the routines map so they can be found during content creation
      if (routine.children) {
        routine.children.forEach((section: any) => {
          state.routines[section.id] = section
        })
      }

      // Find the default section using the utility function
      const defaultSection = findDefaultSection(routine)

      // Extract content from the default section
      let routineContents: any[] = []

      if (defaultSection?.children) {
        // Extract content from the section's children
        routineContents = defaultSection.children
          .filter((child: ResourceManifest) => {
            // Only include children that have a config with a type
            return child.config?.type
          })
          .map((child: ResourceManifest) => ({
            id: String(child.id),
            type: child.config!.type as ResourceTypeName,
            title: child.name,
            description: child.description || '',
            config: child.config! as ResourceConfigManifest
          }))
      }

      state.routineContents[routine.id] =
        routineContents as ResourceManifest<ResourceConfigManifest>[]
    })
    .addCase(fetchRoutine.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
}
