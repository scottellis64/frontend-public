import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { RoutineState } from 'types'

export const updateRoutine = createAsyncThunk(
  'routine/updateRoutine',
  async (routine: any, { rejectWithValue }) => {
    try {
      const response = await API.put(
        'fretstop',
        `/api/resources/${routine.id}`,
        {
          body: routine
        }
      )
      return response
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to update routine'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addUpdateRoutineCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(updateRoutine.fulfilled, (state, action) => {
    const routine = action.payload
    state.routines[routine.id] = routine

    // Only update in routineList if it's a top-level routine (no parent_id)
    if (!routine.parent_id) {
      const index = state.routineList.findIndex(r => r.id === routine.id)
      if (index !== -1) {
        state.routineList[index] = routine
      }
    }
  })
}
