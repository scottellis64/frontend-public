import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import {
  ResourceInsertManifest,
  ResourceTypeName,
  RoutineSectionConfig
} from '@fretstop/types'
import { ResourceConfigManifest } from '@fretstop/types'
import { createDefaultConfig } from '@fretstop/core'
import { RoutineState } from 'types'

export const createDefaultSection = createAsyncThunk(
  'routine/createDefaultSection',
  async (
    {
      routineId,
      originalConfig
    }: { routineId: number; originalConfig?: ResourceConfigManifest },
    { rejectWithValue }
  ) => {
    try {
      // Create the default "Routine Overview" section
      const defaultSection: ResourceInsertManifest<RoutineSectionConfig> = {
        name: 'Routine Overview',
        description: 'Main routine page with all content',
        resourceType: ResourceTypeName.ROUTINE_SECTION,
        parentId: routineId,
        tags: [],
        config: createDefaultConfig(
          ResourceTypeName.ROUTINE_SECTION
        ) as RoutineSectionConfig
      }

      const sectionResponse = await API.post('fretstop', '/api/resources', {
        body: defaultSection
      })

      // Preserve the existing routine config and only add the defaultSectionId
      const existingConfig =
        originalConfig || createDefaultConfig(ResourceTypeName.ROUTINE)

      // Only add defaultSectionId if this is a routine config
      const updatedConfig: ResourceConfigManifest =
        existingConfig.type === ResourceTypeName.ROUTINE
          ? {
              ...existingConfig,
              defaultSectionId: sectionResponse.id
            }
          : existingConfig

      console.log('createDefaultSection - Preserving config:', {
        routineId,
        originalConfigPassed: originalConfig,
        existingConfig,
        updatedConfig
      })

      // Update the routine's config to include the default section ID while preserving existing config
      const routineUpdateResponse = await API.put(
        'fretstop',
        `/api/resources/${routineId}`,
        {
          body: {
            config: updatedConfig
          }
        }
      )

      return { section: sectionResponse, routine: routineUpdateResponse }
    } catch (error) {
      console.error('Failed to create default section:', error)
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to create default section'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addCreateDefaultSectionCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(createDefaultSection.fulfilled, (state, action) => {
    const { section, routine } = action.payload

    // Update the routine with the response from the API (which includes the defaultSectionId)
    state.routines[routine.id] = routine

    // Add the section to the parent routine's children
    const parentRoutine = state.routines[section.parent_id]
    if (parentRoutine) {
      if (!parentRoutine.children) {
        parentRoutine.children = []
      }
      parentRoutine.children.push(section)
    }

    // Also add the section to the routines map
    state.routines[section.id] = section
  })
}
