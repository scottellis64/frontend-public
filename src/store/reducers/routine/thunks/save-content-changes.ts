import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { API } from 'aws-amplify'
import { RoutineState } from 'types'
import { findDefaultSection } from '../utils'
import {
  ResourceConfigManifest,
  ResourceManifest,
  ResourceTypeName,
  ResourceUpdateManifest
} from '@fretstop/types'

export type SaveContentChangesParams = {
  contentId: string // Changed from resourceId to contentId for consistency
  changes: Partial<ResourceUpdateManifest<ResourceConfigManifest>>
  resourceType: ResourceTypeName
}

export const saveContentChanges = createAsyncThunk(
  'routine/saveContentChanges',
  async (
    { contentId, changes, resourceType }: SaveContentChangesParams,
    { rejectWithValue }
  ) => {
    try {
      const requestBody: ResourceUpdateManifest<ResourceConfigManifest> = {
        resourceType,
        config: changes.config,
        name: changes.name,
        description: changes.description
      }

      const response = await API.put(
        'fretstop',
        `/api/resources/${contentId}`,
        {
          body: requestBody
        }
      )
      return { contentId, response }
    } catch (error) {
      console.error('saveContentChanges - Error details:', error)
      return rejectWithValue(
        error instanceof Error ? error.message : 'Failed to save content'
      )
    }
  }
)

// Reducer handlers for this thunk
export const addSaveContentChangesCases = (
  builder: ActionReducerMapBuilder<RoutineState>
) => {
  builder.addCase(saveContentChanges.fulfilled, (state, action) => {
    const { contentId, response } = action.payload
    // Update the content in both editing and main state
    Object.keys(state.routineContents).forEach(routineId => {
      const contents: ResourceManifest<ResourceConfigManifest>[] =
        state.routineContents[parseInt(routineId)]
      const contentIndex = contents.findIndex(
        (c: ResourceManifest<ResourceConfigManifest>) => c.id === contentId
      )
      if (contentIndex !== -1) {
        contents[contentIndex] = {
          ...contents[contentIndex],
          name: response.name,
          description: response.description,
          config: response.config
        }
      }
    })

    // Also update the routine.children array to reflect the changes
    // This ensures the configuration dialog can find the updated resource
    Object.keys(state.routines).forEach(routineId => {
      const routine = state.routines[parseInt(routineId)]
      if (routine.children) {
        // First check direct children
        const childIndex = routine.children.findIndex(
          (child: any) => String(child.id) === contentId
        )
        if (childIndex !== -1) {
          routine.children[childIndex] = {
            ...routine.children[childIndex],
            name: response.name,
            description: response.description,
            config: response.config
          }
        } else {
          // Check children within ALL sections, not just the default section
          if (routine.children) {
            routine.children.forEach((section: any, sectionIndex: number) => {
              if (section.children) {
                const sectionChildIndex = section.children.findIndex(
                  (child: any) => String(child.id) === contentId
                )
                if (sectionChildIndex !== -1) {
                  // Update the content in the section's children
                  if (
                    routine.children &&
                    routine.children[sectionIndex].children
                  ) {
                    routine.children[sectionIndex].children[sectionChildIndex] =
                      {
                        ...routine.children[sectionIndex].children[
                          sectionChildIndex
                        ],
                        name: response.name,
                        description: response.description,
                        config: response.config
                      }
                  }

                  // Also update the section in the routines map if it exists
                  if (state.routines[section.id]) {
                    const sectionInMap = state.routines[section.id]
                    if (sectionInMap.children) {
                      const mapChildIndex = sectionInMap.children.findIndex(
                        (child: any) => String(child.id) === contentId
                      )
                      if (mapChildIndex !== -1) {
                        sectionInMap.children[mapChildIndex] = {
                          ...sectionInMap.children[mapChildIndex],
                          name: response.name,
                          description: response.description,
                          config: response.config
                        }
                      }
                    }
                  }

                  // If this is the default section, also refresh routineContents
                  const defaultSection = findDefaultSection(routine as any)
                  if (
                    defaultSection &&
                    defaultSection.id === section.id &&
                    defaultSection.children
                  ) {
                    const updatedRoutineContents = defaultSection.children
                      .filter((child: any) => {
                        return child.config?.type
                      })
                      .map((child: any) => ({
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

                    state.routineContents[parseInt(routineId)] =
                      updatedRoutineContents
                  }
                }
              }
            })
          }
        }
      }
    })
  })
}
