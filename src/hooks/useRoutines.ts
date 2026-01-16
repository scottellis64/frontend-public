import { useCallback, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { API } from 'aws-amplify'

import {
  ResourceManifest,
  ResourceInsertManifest,
  ResourceUpdateManifest,
  DeleteResourceManifest,
  RoutineConfig,
  ResourceTypeName,
  LayoutType,
  ResourceConfigManifest,
  RoutineSectionConfig
} from '@fretstop/types'
import { BaseApiHookState } from 'types'

// Type for creating routines with default values
export interface CreateRoutineWithDefaultsRequest {
  name: string
  description?: string
  tags?: string[]
  resourceType: ResourceTypeName
  layoutType?: LayoutType
}

import {
  AppDispatch,
  RootState,
  fetchRoutines,
  createRoutine,
  updateRoutine,
  deleteRoutine,
  deleteContent,
  clearError,
  createContent,
  updateRoutineResource,
  saveContentChanges
} from 'store'

export interface UseRoutinesReturn extends BaseApiHookState {
  // State
  routines: ResourceManifest[]

  // CRUD operations
  getRoutines: () => Promise<ResourceManifest[]>
  createRoutine: (
    routine: ResourceInsertManifest<RoutineConfig>
  ) => Promise<void>
  updateRoutine: (
    routine: ResourceUpdateManifest<RoutineConfig>
  ) => Promise<void>
  deleteRoutine: (request: DeleteResourceManifest) => Promise<void>
  deleteContent: (contentId: string, resourceId: number) => Promise<void>

  // Enhanced operations
  createRoutineWithDefaults: (
    input: CreateRoutineWithDefaultsRequest
  ) => Promise<void>

  createSection: (
    request: ResourceInsertManifest<RoutineSectionConfig>
  ) => Promise<ResourceManifest>
  createContent: (
    request: ResourceInsertManifest<RoutineConfig>
  ) => Promise<void>
  saveContentChanges: (
    contentId: string,
    changes: Partial<ResourceUpdateManifest<ResourceConfigManifest>>,
    resourceType: ResourceTypeName
  ) => Promise<void>
  updateResource: (
    routineId: number,
    resourceId: number,
    updates: Partial<ResourceManifest<ResourceConfigManifest>>
  ) => void

  // Utility functions
  clearError: () => void
}

export const useRoutines = (): UseRoutinesReturn => {
  const dispatch = useDispatch<AppDispatch>()
  const fetchingRef = useRef(false)

  // Get routines from Redux state
  const routines = useSelector((state: RootState) => state.routine.routineList)
  const loading = useSelector((state: RootState) => state.routine.loading)
  const error = useSelector((state: RootState) => state.routine.error)

  const handleClearError = useCallback(() => {
    dispatch(clearError())
  }, [dispatch])

  const getRoutines = useCallback(async () => {
    // Prevent duplicate requests
    // The calling component is now responsible for deciding when to fetch.
    // This hook simply provides the function to trigger the fetch.
    // We still prevent concurrent fetches using both the ref and the loading state from Redux.
    if (fetchingRef.current || loading) {
      console.log('getRoutines: Already fetching, skipping duplicate request')
      return Promise.resolve([])
    }

    console.log('getRoutines: Fetching routines')
    try {
      fetchingRef.current = true
      return await dispatch(fetchRoutines()).unwrap()
    } catch (err) {
      console.error('getRoutines: Error fetching routines:', err)
      throw err
    } finally {
      fetchingRef.current = false
    }
  }, [dispatch, loading])

  const handleCreateRoutine = useCallback(
    async (routine: ResourceInsertManifest<RoutineConfig>): Promise<void> => {
      try {
        await dispatch(createRoutine(routine))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to create routine'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  const handleUpdateRoutine = useCallback(
    async (routine: ResourceUpdateManifest<RoutineConfig>): Promise<void> => {
      try {
        await dispatch(updateRoutine(routine))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to update routine'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  const handleDeleteRoutine = useCallback(
    async (request: DeleteResourceManifest): Promise<void> => {
      try {
        await dispatch(deleteRoutine(request.id))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to delete routine'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  // Enhanced operations
  const createRoutineWithDefaults = useCallback(
    async (input: CreateRoutineWithDefaultsRequest) => {
      const routineData: ResourceInsertManifest<RoutineConfig> = {
        name: input.name,
        description: input.description,
        resourceType: input.resourceType,
        tags: input.tags || [],
        config: {
          id: `routine-${Date.now()}`,
          type: ResourceTypeName.ROUTINE,
          layoutType: input.layoutType || LayoutType.STACKED,
          children: []
        },
        children: []
      }

      await handleCreateRoutine(routineData)
    },
    [handleCreateRoutine]
  )

  const createSection = useCallback(
    async (
      request: ResourceInsertManifest<RoutineSectionConfig>
    ): Promise<ResourceManifest> => {
      try {
        // For now, we'll create a section by calling the API directly
        // In the future, this should use a dedicated createSection thunk
        const response = await API.post('fretstop', '/api/resources', {
          body: {
            name: request.name,
            description: request.description,
            resourceType: request.resourceType,
            parentId: request.parentId,
            tags: request.tags,
            config: request.config
          }
        })

        return response
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to create section'
        throw new Error(errorMessage)
      }
    },
    []
  )

  const createContentInSection = useCallback(
    async (request: ResourceInsertManifest<RoutineConfig>): Promise<void> => {
      try {
        // Convert ResourceInsertManifest to ResourceManifest for the thunk
        const contentManifest: ResourceManifest = {
          id: 0, // Temporary ID, will be replaced by API response
          name: request.name,
          description: request.description,
          resourceType: request.resourceType,
          parentId: request.parentId,
          config: request.config || {},
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: request.tags || []
        }

        await dispatch(
          createContent({
            routineId: request.parentId!,
            content: contentManifest,
            resourceType: request.resourceType
          })
        )
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to create content'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  const updateResourceInRoutine = useCallback(
    (
      routineId: number,
      resourceId: number,
      updates: Partial<ResourceManifest<ResourceConfigManifest>>
    ) => {
      dispatch(
        updateRoutineResource({
          routineId,
          resourceId,
          updates
        })
      )
    },
    [dispatch]
  )

  const handleSaveContentChanges = useCallback(
    async (
      contentId: string,
      changes: Partial<ResourceUpdateManifest<ResourceConfigManifest>>,
      resourceType: ResourceTypeName
    ): Promise<void> => {
      try {
        await dispatch(saveContentChanges({ contentId, changes, resourceType }))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to save content changes'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  const handleDeleteContent = useCallback(
    async (contentId: string, resourceId: number): Promise<void> => {
      try {
        await dispatch(deleteContent({ contentId, resourceId }))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to delete content'
        throw new Error(errorMessage)
      }
    },
    [dispatch]
  )

  return {
    routines,
    loading,
    error,
    getRoutines,
    createRoutine: handleCreateRoutine,
    updateRoutine: handleUpdateRoutine,
    deleteRoutine: handleDeleteRoutine,
    deleteContent: handleDeleteContent,
    createRoutineWithDefaults,
    createSection,
    createContent: createContentInSection,
    saveContentChanges: handleSaveContentChanges,
    updateResource: updateResourceInRoutine,
    clearError: handleClearError
  }
}
