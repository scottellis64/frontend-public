import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { ResourceManifest } from '@fretstop/types'
import { RoutineState } from 'types'

export const fetchRoutines = createAsyncThunk(
  'routine/fetchRoutines',
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get('fretstop', '/api/resources', {
        queryStringParameters: {
          resourceType: 'routine'
        }
      })
      return response.resources || []
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to fetch routines'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addFetchRoutinesCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder
    .addCase(fetchRoutines.pending, state => {
      state.loading = true
      state.error = null
    })
    .addCase(fetchRoutines.fulfilled, (state, action) => {
      state.loading = false
      state.routineList = action.payload
      // Also add to routines map, but preserve existing routine data that has children
      action.payload.forEach((routine: ResourceManifest) => {
        const existingRoutine = state.routines[routine.id]
        // If the existing routine has children (from fetchRoutine), preserve them
        if (existingRoutine && existingRoutine.children) {
          state.routines[routine.id] = {
            ...routine,
            children: existingRoutine.children
          }
        } else {
          state.routines[routine.id] = routine
        }
      })
    })
    .addCase(fetchRoutines.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload as string
    })
}
