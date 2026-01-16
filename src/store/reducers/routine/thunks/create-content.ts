import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { RootState } from 'store'
import { API } from 'aws-amplify'
import {
  ResourceManifest,
  ResourceConfigManifest,
  ResourceCreateManifest,
  RoutineConfig,
  ResourceTypeName
} from '@fretstop/types'
import { RoutineState } from 'types'
import { findDefaultSection } from '../utils'

export type CreateContentParams = {
  routineId: number
  content: ResourceManifest
  resourceType: ResourceTypeName
  forceRoutineLevel?: boolean
}

export const createContent = createAsyncThunk(
  'routine/createContent',
  async (
    {
      routineId,
      content,
      resourceType,
      forceRoutineLevel = false
    }: CreateContentParams,
    { rejectWithValue, getState }
  ) => {
    try {
      // Check if the routineId is a main routine or a section
      const state = getState() as RootState
      const routineState: RoutineState = state.routine
      const routine: ResourceManifest<RoutineConfig> = routineState.routines[
        routineId
      ] as ResourceManifest<RoutineConfig>

      // If this is a main routine, we need to find its default section
      // UNLESS forceRoutineLevel is true (for lesson layout widgets)
      let actualParentId = routineId
      if (routine && !routine.parentId && !forceRoutineLevel) {
        // This is a main routine, find its default section
        const sections = Object.values(state.routine.routines).filter(
          r => r.parentId === routineId
        )
        if (sections.length > 0) {
          actualParentId = sections[0].id
        }
      }

      console.log('Creating content with actualParentId:', actualParentId)

      // Create the new config structure using the ResourceConfig format
      const resourceConfig: Partial<ResourceConfigManifest> = {
        type: content.resourceType,
        id: content.id
      }

      const requestBody: ResourceCreateManifest = {
        parentId: actualParentId,
        name: content.name,
        description: content.description,
        resourceType,
        config: resourceConfig as ResourceConfigManifest
      }

      const response = await API.post('fretstop', '/api/resources', {
        body: requestBody
      })

      // Extract the actual resource data from the API response
      const resourceData = response.data || response

      return { content, response: resourceData }
    } catch (error) {
      console.error('Failed to create content', error)
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to create content'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addCreateContentCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(createContent.fulfilled, (state, action) => {
    const { content, response } = action.payload
    const parentId = response.parentId

    // Create the new content object with the real ID from the response
    const newContent: ResourceManifest = {
      id: String(response.id),
      parentId,
      resourceType: response.resourceType,
      name: response.name,
      description: response.description || '',
      config: response.config || {},
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      tags: response.tags || []
    }

    // Create the new resource object
    const newResource: ResourceManifest = {
      id: response.id,
      parentId: parentId,
      name: response.name,
      description: response.description || '',
      resourceType: response.resourceType,
      config: response.config,
      createdAt: response.createdAt,
      updatedAt: response.updatedAt,
      tags: response.tags || []
    }

    // Add the new resource to the parent's children array
    const parentResource = state.routines[parentId]

    if (parentResource) {
      if (!parentResource.children) {
        parentResource.children = []
      }
      parentResource.children.push(newResource)
    }

    // If the parent is a section (has a parent_id), also update the main routine's children
    // to ensure the section's updated children are reflected
    if (parentResource && parentResource.parentId) {
      const mainRoutine = state.routines[
        parentResource.parentId
      ] as ResourceManifest<RoutineConfig>

      if (mainRoutine && mainRoutine.children) {
        // Find the section in the main routine's children and update it
        const sectionIndex = mainRoutine.children.findIndex(
          (child: ResourceManifest) => child.id === parentId
        )

        if (sectionIndex !== -1) {
          // Update the section with the new children array
          mainRoutine.children[sectionIndex] = {
            ...mainRoutine.children[sectionIndex],
            children: parentResource.children
          }

          // Refresh the routineContents for the main routine from the updated section
          const defaultSection = findDefaultSection(mainRoutine)

          if (defaultSection?.children) {
            // Extract content from the section's children
            const updatedRoutineContents = defaultSection.children
              .filter((child: ResourceManifest) => {
                // Only include children that have a config with a type
                return child.config?.type
              })
              .map((child: ResourceManifest) => ({
                id: String(child.id),
                parentId: child.parentId,
                resourceType: child.resourceType,
                name: child.name,
                description: child.description,
                config: child.config!,
                createdAt: child.createdAt,
                updatedAt: child.updatedAt,
                tags: child.tags || []
              }))

            // Update the routineContents for the main routine
            state.routineContents[parentResource.parentId] =
              updatedRoutineContents
          }
        }
      }
    }

    // Add to routine contents only if the parent is a main routine (no parent_id)
    // Section content should not be added to routineContents
    if (!parentResource || !parentResource.parentId) {
      if (!state.routineContents[parentId]) {
        state.routineContents[parentId] = []
      }
      state.routineContents[parentId].push(
        newContent as ResourceManifest<ResourceConfigManifest>
      )
    }

    // Update editing contents - replace temporary ID with real ID
    if (state.editingContents[parentId]) {
      const tempIndex = state.editingContents[parentId].findIndex(
        (c: ResourceManifest) => c.id === content.id
      )
      if (tempIndex !== -1) {
        state.editingContents[parentId][tempIndex] =
          newContent as ResourceManifest<ResourceConfigManifest>
      }
    }
  })
}
