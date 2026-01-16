import { ResourceConfigManifest, ResourceManifest } from '@fretstop/types'
import { useCallback, useMemo, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  AppDispatch,
  RootState,
  startEditing,
  stopEditing,
  updateEditingContent,
  reorderContents,
  addContentToEditing,
  removeContentFromEditing,
  resetEditingState,
  fetchRoutine,
  saveContentChanges,
  createContent,
  clearError
} from 'store'

// Global cache to persist across component lifecycles
const globalLoadedCache = new Set<number>()

export interface UseRoutineEditingReturn {
  // State
  routine: ResourceManifest | null
  editingContents: ResourceManifest[]
  isEditing: boolean
  loading: boolean
  error: string | null

  // Editing actions
  startEditing: () => void
  stopEditing: () => void
  saveChanges: () => Promise<void>
  cancelChanges: () => void

  // Content manipulation
  updateContent: (contentId: string, changes: Partial<ResourceManifest>) => void
  reorderContent: (contentIds: string[]) => void
  addContent: (content: ResourceManifest) => void
  removeContent: (contentId: string) => void

  // Utility
  hasUnsavedChanges: boolean
  clearError: () => void
}

export const useRoutineEditing = (
  resourceId: number
): UseRoutineEditingReturn => {
  const dispatch = useDispatch<AppDispatch>()

  // Select state from Redux
  const {
    routines,
    routineContents,
    editingContents,
    editingRoutineId,
    loading,
    error
  } = useSelector((state: RootState) => state.routine)

  // Get resource types from Redux state
  const routine = routines[resourceId] || null
  const contents: ResourceManifest<ResourceConfigManifest | null>[] =
    routineContents[resourceId] || []
  const currentEditingContents: ResourceManifest<ResourceConfigManifest | null>[] =
    editingContents[resourceId] || []
  const isEditing = editingRoutineId === resourceId

  // Check if there are unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    if (!isEditing) return false

    const originalContents = contents
    const editingContents = currentEditingContents

    if (originalContents.length !== editingContents.length) return true

    return editingContents.some((editingContent, index) => {
      const originalContent = originalContents[index]
      return JSON.stringify(editingContent) !== JSON.stringify(originalContent)
    })
  }, [isEditing, contents, currentEditingContents])

  // Actions
  const handleStartEditing = useCallback(() => {
    dispatch(startEditing(resourceId))
  }, [dispatch, resourceId])

  const handleStopEditing = useCallback(() => {
    dispatch(stopEditing())
  }, [dispatch])

  const handleSaveChanges = useCallback(async () => {
    if (!hasUnsavedChanges) return

    try {
      // Separate temporary and existing content
      const temporaryContent = currentEditingContents.filter(content =>
        content.id.startsWith('temp-')
      )
      const existingContent = currentEditingContents.filter(
        content => !content.id.startsWith('temp-')
      )

      // Create new resources for temporary content
      const createPromises = temporaryContent.map(async content => {
        return dispatch(
          createContent({
            routineId: resourceId,
            content,
            resourceType: content.resourceType
          })
        ).unwrap()
      })

      // Save content changes - only for existing content (not temporary IDs)
      const updatePromises = existingContent.map(content => {
        const originalContent = contents.find(c => c.id === content.id)
        if (
          !originalContent ||
          JSON.stringify(content) !== JSON.stringify(originalContent)
        ) {
          return dispatch(
            saveContentChanges({
              contentId: content.id,
              resourceType: content.resourceType,
              changes: {
                name: content.name,
                description: content.description,
                config: content.config || undefined
              }
            })
          ).unwrap()
        }
        return Promise.resolve()
      })

      // Wait for all operations to complete
      await Promise.all([...createPromises, ...updatePromises])

      // Stop editing after successful save
      dispatch(stopEditing())
    } catch (error) {
      console.error('Failed to save changes:', error)
      throw error
    }
  }, [
    dispatch,
    resourceId,
    hasUnsavedChanges,
    currentEditingContents,
    contents
  ])

  const handleCancelChanges = useCallback(() => {
    dispatch(resetEditingState(resourceId))
    dispatch(stopEditing())
  }, [dispatch, resourceId])

  const handleUpdateContent = useCallback(
    (
      contentId: string,
      changes: Partial<ResourceManifest<ResourceConfigManifest | null>>
    ) => {
      dispatch(
        updateEditingContent({
          routineId: resourceId,
          contentId,
          changes: {
            ...changes,
            config: changes.config || undefined
          }
        })
      )
    },
    [dispatch, resourceId]
  )

  const handleReorderContent = useCallback(
    (contentIds: string[]) => {
      dispatch(
        reorderContents({
          routineId: resourceId,
          contentIds
        })
      )
    },
    [dispatch, resourceId]
  )

  const handleAddContent = useCallback(
    (content: ResourceManifest) => {
      dispatch(
        addContentToEditing({
          routineId: resourceId,
          content: {
            ...content,
            config: content.config || {}
          } as ResourceManifest<ResourceConfigManifest>
        })
      )
    },
    [dispatch, resourceId]
  )

  const handleRemoveContent = useCallback(
    (contentId: string) => {
      dispatch(
        removeContentFromEditing({
          routineId: resourceId,
          contentId
        })
      )
    },
    [dispatch, resourceId]
  )

  const handleClearError = useCallback(() => {
    dispatch(clearError())
  }, [dispatch])

  // Auto-load routine on mount and when resourceId changes
  useEffect(() => {
    console.log(
      'useEffect triggered for resourceId:',
      resourceId,
      'already loaded in global cache:',
      globalLoadedCache.has(resourceId)
    )

    // Only load if we haven't already loaded this resourceId in the global cache
    if (!globalLoadedCache.has(resourceId)) {
      console.log('Dispatching fetchRoutine for resourceId:', resourceId)
      globalLoadedCache.add(resourceId)
      dispatch(fetchRoutine(resourceId))
    }
  }, [resourceId, dispatch])

  return {
    // State
    routine,
    editingContents: currentEditingContents,
    isEditing,
    loading,
    error,

    // Editing actions
    startEditing: handleStartEditing,
    stopEditing: handleStopEditing,
    saveChanges: handleSaveChanges,
    cancelChanges: handleCancelChanges,

    // Content manipulation
    updateContent: handleUpdateContent,
    reorderContent: handleReorderContent,
    addContent: handleAddContent,
    removeContent: handleRemoveContent,

    // Utility
    hasUnsavedChanges,
    clearError: handleClearError
  }
}
