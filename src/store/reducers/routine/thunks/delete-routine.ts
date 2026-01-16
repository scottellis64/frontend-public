import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { RoutineState } from 'types'

export const deleteRoutine = createAsyncThunk(
  'routine/deleteRoutine',
  async (routineId: number, { rejectWithValue }) => {
    try {
      await API.del('fretstop', '/api/resources', {
        body: { resourceId: routineId }
      })
      return routineId
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to delete routine'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addDeleteRoutineCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(deleteRoutine.fulfilled, (state, action) => {
    const routineId = action.payload
    const deletedRoutine = state.routines[routineId]

    delete state.routines[routineId]
    delete state.routineContents[routineId]
    delete state.editingContents[routineId]

    // Only remove from routineList if it's a top-level routine (no parent_id)
    if (deletedRoutine && !deletedRoutine.parentId) {
      state.routineList = state.routineList.filter(r => r.id !== routineId)
    }
  })
}
