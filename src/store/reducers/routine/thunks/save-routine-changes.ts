import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import {
  ResourceUpdateManifest,
  ResourceConfigManifest,
  ResourceTypeName
} from '@fretstop/types'
import { RoutineState } from 'types'

export type SaveRoutineChangesParams = {
  routineId: number
  changes: Partial<ResourceUpdateManifest<ResourceConfigManifest>>
  resourceType: ResourceTypeName
}

export const saveRoutineChanges = createAsyncThunk(
  'routine/saveRoutineChanges',
  async (
    { routineId, changes, resourceType }: SaveRoutineChangesParams,
    { rejectWithValue }
  ) => {
    try {
      const requestBody: ResourceUpdateManifest<ResourceConfigManifest> = {
        resourceType,
        name: changes.name,
        description: changes.description,
        config: changes.config
      }

      const response = await API.put(
        'fretstop',
        `/api/resources/${routineId}`,
        {
          body: requestBody
        }
      )
      return response
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to save routine'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addSaveRoutineChangesCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(saveRoutineChanges.fulfilled, (state, action) => {
    const routine = action.payload
    state.routines[routine.id] = routine

    // Commit editing changes to main state
    if (state.editingContents[routine.id]) {
      state.routineContents[routine.id] = [
        ...state.editingContents[routine.id]
      ] as any
    }
  })
}
