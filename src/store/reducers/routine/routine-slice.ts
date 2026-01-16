import { ActionReducerMapBuilder, createSlice } from '@reduxjs/toolkit'
import { RoutineState } from 'types'

import {
  startEditing as startEditingSlice,
  stopEditing as stopEditingSlice,
  updateEditingContent as updateEditingContentSlice,
  reorderContents as reorderContentsSlice,
  addContentToEditing as addContentToEditingSlice,
  removeContentFromEditing as removeContentFromEditingSlice,
  resetEditingState as resetEditingStateSlice,
  clearError as clearErrorSlice,
  updateRoutineResource as updateRoutineResourceSlice,
  addSectionToRoutine as addSectionToRoutineSlice
} from './slices'

import {
  addCreateContentCases,
  addCreateDefaultSectionCases,
  addCreateRoutineCases,
  addDeleteContentCases,
  addDeleteRoutineCases,
  addFetchRoutineCases,
  addFetchRoutinesCases,
  addSaveContentChangesCases,
  addSaveRoutineChangesCases,
  addUpdateRoutineCases
} from './thunks'

const initialState: RoutineState = {
  routines: {},
  routineList: [],
  routineContents: {},
  loading: false,
  error: null,
  editingRoutineId: null,
  editingContents: {}
}

const routineSlice = createSlice({
  name: 'routine',
  initialState,
  reducers: {
    startEditing: startEditingSlice,

    stopEditing: stopEditingSlice,

    updateEditingContent: updateEditingContentSlice,

    reorderContents: reorderContentsSlice,

    addContentToEditing: addContentToEditingSlice,

    removeContentFromEditing: removeContentFromEditingSlice,

    // Reset editing state to match persisted state
    resetEditingState: resetEditingStateSlice,

    clearError: clearErrorSlice,

    // Update a specific resource within a routine
    updateRoutineResource: updateRoutineResourceSlice,

    // Add a section to a routine's children array
    addSectionToRoutine: addSectionToRoutineSlice
  },
  extraReducers: (builder: ActionReducerMapBuilder<RoutineState>) => {
    // Fetch operations
    addFetchRoutinesCases(builder)
    addFetchRoutineCases(builder)

    // Create operations
    addCreateRoutineCases(builder)
    addCreateContentCases(builder)
    addCreateDefaultSectionCases(builder)

    // Update operations
    addUpdateRoutineCases(builder)
    addSaveRoutineChangesCases(builder)
    addSaveContentChangesCases(builder)

    // Delete operations
    addDeleteRoutineCases(builder)
    addDeleteContentCases(builder)
  }
})

export const {
  startEditing,
  stopEditing,
  updateEditingContent,
  reorderContents,
  addContentToEditing,
  removeContentFromEditing,
  resetEditingState,
  clearError,
  updateRoutineResource,
  addSectionToRoutine
} = routineSlice.actions

export default routineSlice.reducer
