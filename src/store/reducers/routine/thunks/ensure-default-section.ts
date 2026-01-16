import { createAsyncThunk } from '@reduxjs/toolkit'
import { RootState } from 'store'
import { createDefaultSection } from './create-default-section'
import { ResourceManifest, RoutineConfig } from '@fretstop/types'

export const ensureDefaultSection = createAsyncThunk(
  'routine/ensureDefaultSection',
  async (routineId: number, { rejectWithValue, dispatch, getState }) => {
    try {
      const state = getState() as RootState

      // Check if the routine already has a default section ID in its config
      const routine: ResourceManifest<RoutineConfig> = state.routine.routines[
        routineId
      ] as ResourceManifest<RoutineConfig>
      const hasDefaultSectionId = routine?.config?.defaultSectionId

      if (hasDefaultSectionId) {
        return routineId
      }

      // Create a default section
      await dispatch(
        createDefaultSection({
          routineId,
          originalConfig: routine?.config
        })
      ).unwrap()

      return routineId
    } catch (error) {
      console.error('Failed to ensure default section:', error)
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to ensure default section'
      )
    }
  }
)
