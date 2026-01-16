import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useDispatch } from 'react-redux'
import {
  useNavigate,
  useParams as useRouterParams
} from 'react-router-dom/dist'

import {
  Box,
  Typography,
  Grid,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material'

import { Add as AddIcon } from '@mui/icons-material'
import DeleteIcon from '@mui/icons-material/Delete'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'

import { useRoutines } from 'hooks'
import { ResourceManifest } from '@fretstop/types'
import { RoutineWidget, ResourceSlideOut } from 'components'
import { RoutineDialog } from './RoutineDialog'

import { ResourceTypeName } from '@fretstop/types'

import { removeInstance } from 'store'
import { syncFretboardConfig, updateFretboardConfig } from 'utils'

export const PracticeRoutinesPage = () => {
  const navigate = useNavigate()
  const params = useRouterParams()
  const routineId = params.routineId ? parseInt(params.routineId) : null
  const sectionId = params.sectionId ? parseInt(params.sectionId) : null
  const dispatch = useDispatch()

  const {
    routines,
    loading,
    error,
    getRoutines,
    updateRoutine,
    deleteRoutine,
    deleteContent,
    createRoutineWithDefaults,
    createSection,
    createContent,
    saveContentChanges,
    updateResource
  } = useRoutines()

  // State for dialogs and slide-outs
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingRoutine, setEditingRoutine] = useState<ResourceManifest | null>(
    null
  )
  const [slideOutOpen, setSlideOutOpen] = useState(false)
  const [slideOutType, setSlideOutType] = useState<'section' | 'content'>(
    'content'
  )
  const [slideOutContentType, setSlideOutContentType] = useState('')
  // Ref to track if the initial routine fetch has been triggered.
  // This prevents the fetch from being called on every render.
  const initialLoadTriggered = useRef(false)
  const [slideOutResource, setSlideOutResource] =
    useState<ResourceManifest | null>(null)
  const [slideOutActiveTab, setSlideOutActiveTab] = useState(0)

  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
    sectionId // Initialize with section ID from URL
  )

  // Add ref to store selected routine for stable callbacks
  const selectedRoutineRef = useRef<ResourceManifest | null>(null)

  // Find the selected routine based on URL parameter
  const selectedRoutine = routineId
    ? routines.find(routine => routine.id === routineId)
    : null

  // Calculate parentId with proper dependencies and logging
  const parentId = useMemo(() => {
    if (slideOutType !== 'content') {
      console.log('parentId: Not content type, returning undefined')
      return undefined
    }

    const isLessonLayoutWidget =
      slideOutResource?.id === 0 &&
      (selectedRoutine?.config as any)?.layoutType === 'lesson_layout' &&
      slideOutResource?.parentId === selectedRoutine?.id

    // For new routines, try to find the default section first
    let calculatedParentId = slideOutResource?.parentId

    if (!calculatedParentId) {
      if (selectedSectionId) {
        // Use the selected section
        calculatedParentId = selectedSectionId
      } else if (
        selectedRoutine &&
        (selectedRoutine.config as any)?.defaultSectionId
      ) {
        // For new routines without a selected section, use the default section
        calculatedParentId = (selectedRoutine.config as any).defaultSectionId
      } else {
        // Fallback to routine ID (should not happen for new routines)
        calculatedParentId = selectedRoutine?.id
      }
    }

    // Override for lesson layout widgets
    if (isLessonLayoutWidget) {
      calculatedParentId = selectedRoutine?.id
    }

    console.log('parentId calculation:', {
      slideOutType,
      slideOutResourceId: slideOutResource?.id,
      slideOutResourceParentId: slideOutResource?.parentId,
      routineLayoutType: (selectedRoutine?.config as any)?.layoutType,
      selectedSectionId,
      defaultSectionId: (selectedRoutine?.config as any)?.defaultSectionId,
      routineId: selectedRoutine?.id,
      isLessonLayoutWidget,
      calculatedParentId,
      slideOutOpen
    })

    return calculatedParentId
  }, [
    slideOutType,
    slideOutResource?.id,
    slideOutResource?.parentId,
    (selectedRoutine?.config as any)?.layoutType,
    selectedRoutine?.id,
    selectedSectionId,
    slideOutOpen // Include slideOutOpen to recalculate when dialog opens/closes
  ])

  // Load routines when component mounts and routines haven't been loaded yet
  useEffect(() => {
    // This effect should only run once to trigger the initial data load.
    // The previous logic `!loading && routines.length === 0` caused an infinite
    // loop if the API returned an empty array. Using a ref to track the
    // initial call is a safer pattern.
    if (!initialLoadTriggered.current) {
      initialLoadTriggered.current = true
      getRoutines().catch(error => {
        // The useRoutines hook should handle caching, so we just fire and forget.
        if (!error.message?.includes('already')) {
          console.error('Failed to load routines:', error)
        }
      })
    }
  }, [getRoutines]) // IMPORTANT: getRoutines must be memoized in useRoutines for this to work correctly.

  // Handle case where routine ID is provided but routine is not found
  useEffect(() => {
    if (routineId && !loading && routines.length > 0) {
      const routine = routines.find(r => r.id === routineId)

      if (!routine) {
        // Routine not found, redirect to routines list
        navigate('/routines', { replace: true })
      } else if (!sectionId) {
        // Use the default section from routine config
        const defaultSectionId = (routine.config as any)?.defaultSectionId

        if (defaultSectionId) {
          navigate(`/routines/${routineId}/section/${defaultSectionId}`, {
            replace: true
          })
        } else {
          // If no default section is set, try to find the "Routine Overview" section
          const routineOverviewSection = routine.children?.find(
            (child: ResourceManifest) => child.name === 'Routine Overview'
          )

          if (routineOverviewSection) {
            navigate(
              `/routines/${routineId}/section/${routineOverviewSection.id}`,
              {
                replace: true
              }
            )
          }
        }
      }
    }
  }, [routineId, sectionId, loading, routines, navigate])

  // Handle section ID changes from URL
  useEffect(() => {
    if (sectionId !== selectedSectionId) {
      setSelectedSectionId(sectionId)
    }
  }, [sectionId])

  // Validate section ID exists in the routine's children
  useEffect(() => {
    if (selectedRoutine && selectedSectionId && selectedRoutine.children) {
      const sectionExists = selectedRoutine.children.some(
        (child: ResourceManifest) => child.id === selectedSectionId
      )

      if (!sectionExists) {
        // Only redirect if we're not already in the process of navigating
        const currentPath = window.location.pathname
        const expectedPath = `/routines/${selectedRoutine.id}/section/${selectedSectionId}`

        if (currentPath === expectedPath) {
          // For new routines, the default section might not be loaded yet
          // Check if this is a new routine (no children yet) and if the sectionId matches the defaultSectionId
          const defaultSectionId = (selectedRoutine.config as any)
            ?.defaultSectionId
          const isNewRoutine = selectedRoutine.children.length === 0
          const isDefaultSection = defaultSectionId === selectedSectionId

          if (isNewRoutine && isDefaultSection) {
            // Don't redirect for new routines with default section - wait for section to load
            console.log(
              'PracticeRoutinesPage - New routine with default section, waiting for section to load'
            )
            return
          }

          // Navigate to the routine without a specific section
          navigate(`/routines/${selectedRoutine.id}`, { replace: true })
        }
      }
    }
  }, [selectedRoutine, selectedSectionId, navigate])

  // Update ref when selectedRoutine changes
  useEffect(() => {
    selectedRoutineRef.current = selectedRoutine || null
  }, [selectedRoutine])

  // Ensure a section is selected when routine is loaded but no section is specified
  useEffect(() => {
    if (selectedRoutine && !selectedSectionId && !loading) {
      // Check if the URL already has a section parameter to avoid conflicts
      const currentPath = window.location.pathname
      const hasSectionInUrl = currentPath.includes('/section/')

      if (hasSectionInUrl) {
        // URL already has a section, let the URL-based logic handle it
        console.log(
          'PracticeRoutinesPage - URL already has section, skipping auto-selection'
        )
        return
      }

      // Try to find the default section first
      const defaultSectionId = (selectedRoutine.config as any)?.defaultSectionId

      if (defaultSectionId) {
        const newUrl = `/routines/${selectedRoutine.id}/section/${defaultSectionId}`

        // Check if we're trying to navigate to the same URL too quickly
        const now = Date.now()
        const lastNav = lastNavigationRef.current
        if (
          lastNav &&
          lastNav.url === newUrl &&
          now - lastNav.timestamp < NAVIGATION_THROTTLE_MS
        ) {
          console.log(
            'PracticeRoutinesPage - Throttling auto-selection navigation'
          )
          return
        }

        lastNavigationRef.current = { url: newUrl, timestamp: now }
        navigate(newUrl, { replace: true })
      } else {
        // Fallback to "Routine Overview" section
        const routineOverviewSection = selectedRoutine.children?.find(
          (child: ResourceManifest) => child.name === 'Routine Overview'
        )

        if (routineOverviewSection) {
          const newUrl = `/routines/${selectedRoutine.id}/section/${routineOverviewSection.id}`

          // Check if we're trying to navigate to the same URL too quickly
          const now = Date.now()
          const lastNav = lastNavigationRef.current
          if (
            lastNav &&
            lastNav.url === newUrl &&
            now - lastNav.timestamp < NAVIGATION_THROTTLE_MS
          ) {
            console.log(
              'PracticeRoutinesPage - Throttling auto-selection navigation'
            )
            return
          }

          lastNavigationRef.current = { url: newUrl, timestamp: now }
          navigate(newUrl, { replace: true })
        }
      }
    }
  }, [selectedRoutine, selectedSectionId, loading, navigate])

  const handleCreateRoutine = useCallback(
    async (input: {
      name: string
      description?: string
      tags?: string[]
      layoutType?: string
    }) => {
      await createRoutineWithDefaults({
        ...input,
        resourceType: ResourceTypeName.ROUTINE,
        layoutType: (input.layoutType || 'stacked_layout') as any
      })

      setIsCreateDialogOpen(false)
    },
    [createRoutineWithDefaults]
  )

  const handleUpdateRoutine = useCallback(
    async (input: { name: string; description?: string; tags?: string[] }) => {
      if (!editingRoutine) return

      await updateRoutine({
        id: editingRoutine.id,
        name: input.name,
        description: input.description,
        tags: input.tags || []
      })

      setEditingRoutine(null)
    },
    [updateRoutine, editingRoutine]
  )

  const handleDeleteRoutine = useCallback(
    async (routineId: number) => {
      await deleteRoutine({
        id: routineId
      })
    },
    [deleteRoutine]
  )

  const handleRoutineClick = useCallback(
    (routine: ResourceManifest) => {
      // Use the default section from routine config
      const defaultSectionId = (routine.config as any)?.defaultSectionId

      if (defaultSectionId) {
        navigate(`/routines/${routine.id}/section/${defaultSectionId}`)
        return
      }

      // Fallback to routine without section if no default section found
      navigate(`/routines/${routine.id}`)
    },
    [navigate]
  )

  // Handle edit widget
  const handleEditWidget = useCallback((widgetResource: any) => {
    const type = widgetResource.config?.type as ResourceTypeName
    if (!type || !Object.values(ResourceTypeName).includes(type)) {
      console.warn('Unknown or unsupported content type:', type)
      return
    }

    // Transform the content object into a proper ResourceManifest object for ResourceSlideOut
    const transformedResource: ResourceManifest = {
      id: parseInt(widgetResource.id),
      name: widgetResource.title || '',
      description: widgetResource.description || '',
      resourceType: ResourceTypeName.ROUTINE, // Default to ROUTINE for content
      parentId: widgetResource.parent_id || null, // Preserve the original parent_id
      config: widgetResource.config,
      tags: widgetResource.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setSlideOutType('content')
    setSlideOutContentType(type)
    setSlideOutResource(transformedResource)
    setSlideOutActiveTab(1) // Start with configuration tab
    setSlideOutOpen(true)
  }, [])

  // Handle delete widget from lesson layout tab menu
  const handleDeleteWidget = useCallback(
    async (widgetId: string) => {
      try {
        const currentRoutine = selectedRoutineRef.current
        if (!currentRoutine) {
          throw new Error('No current routine found')
        }

        const resourceId = parseInt(widgetId)

        // Check if it's a fretboard widget and clean up guitar state first
        const widget = currentRoutine.children?.find(
          (child: any) => child.id === resourceId
        )
        if (widget && widget.config?.type === 'fretboard') {
          // Remove fretboard instances from Redux guitar state
          const fretboardId = `routine-fretboard-${resourceId}`
          const sectionFretboardId = `routine-section-fretboard-${resourceId}`

          dispatch(removeInstance(fretboardId))
          dispatch(removeInstance(sectionFretboardId))
        }

        // Delete the widget using the existing delete content function
        await deleteContent(String(resourceId), resourceId)

        console.log('handleDeleteWidget - Successfully deleted widget:', {
          widgetId,
          resourceId
        })
      } catch (error) {
        console.error('handleDeleteWidget - error:', error)
        // You might want to show a toast notification here
      }
    },
    [selectedRoutineRef, dispatch, deleteContent]
  )

  // Throttling mechanism to prevent rapid successive navigations
  const lastNavigationRef = useRef<{ url: string; timestamp: number } | null>(
    null
  )
  const NAVIGATION_THROTTLE_MS = 1000 // 1 second throttle

  // Handle section selection from RoutineWidget
  const handleSectionSelect = useCallback(
    (sectionId: number | null) => {
      const currentRoutine = selectedRoutineRef.current
      console.log('PracticeRoutinesPage - handleSectionSelect called with:', {
        sectionId,
        selectedRoutine: currentRoutine?.id,
        currentUrl: window.location.pathname
      })

      if (!currentRoutine) {
        console.log('PracticeRoutinesPage - No selectedRoutine, returning')
        return
      }

      if (sectionId) {
        // Navigate to the specific section
        const newUrl = `/routines/${currentRoutine.id}/section/${sectionId}`

        // Check if we're trying to navigate to the same URL too quickly
        const now = Date.now()
        const lastNav = lastNavigationRef.current
        if (
          lastNav &&
          lastNav.url === newUrl &&
          now - lastNav.timestamp < NAVIGATION_THROTTLE_MS
        ) {
          console.log(
            'PracticeRoutinesPage - Throttling navigation to prevent infinite loop'
          )
          return
        }

        console.log('PracticeRoutinesPage - Navigating to:', newUrl)
        lastNavigationRef.current = { url: newUrl, timestamp: now }
        navigate(newUrl, { replace: true })
      } else {
        // Navigate to the routine without a specific section
        const newUrl = `/routines/${currentRoutine.id}`

        // Check if we're trying to navigate to the same URL too quickly
        const now = Date.now()
        const lastNav = lastNavigationRef.current
        if (
          lastNav &&
          lastNav.url === newUrl &&
          now - lastNav.timestamp < NAVIGATION_THROTTLE_MS
        ) {
          console.log(
            'PracticeRoutinesPage - Throttling navigation to prevent infinite loop'
          )
          return
        }

        console.log('PracticeRoutinesPage - Navigating to:', newUrl)
        lastNavigationRef.current = { url: newUrl, timestamp: now }
        navigate(newUrl, { replace: true })
      }
    },
    [navigate] // Only depend on navigate, making this callback stable
  )

  // Handle save resource from slide-out
  const handleSaveResource = useCallback(
    async (resourceData: Partial<ResourceManifest>) => {
      try {
        // Capture the parentId at the start before any state changes
        const capturedParentId = parentId
        console.log('handleSaveResource - Captured parentId:', capturedParentId)

        if (slideOutResource && slideOutResource.id > 0) {
          // Update existing resource (only if ID is valid)
          const currentRoutine = selectedRoutineRef.current
          if (!currentRoutine) {
            throw new Error('No current routine found')
          }

          updateResource(currentRoutine.id, slideOutResource.id, {
            name: resourceData.name,
            description: resourceData.description,
            tags: resourceData.tags || [],
            config: resourceData.config as any
          })

          // Save content changes if it's a content item
          if (slideOutType === 'content') {
            // Get the widget resource type ID (assuming it's 7 based on other code)
            const widgetResourceType = ResourceTypeName.ROUTINE
            if (widgetResourceType) {
              await saveContentChanges(
                String(slideOutResource.id),
                {
                  name: resourceData.name || '',
                  description: resourceData.description || '',
                  config: resourceData.config as any
                },
                ResourceTypeName.ROUTINE
              )

              // Update fretboard configuration to trigger React re-renders through Redux state changes
              const updatedContent = {
                id: String(slideOutResource.id),
                type: 'fretboard' as any,
                title: resourceData.name,
                description: resourceData.description || '',
                config: resourceData.config
              }

              // Update both routine and section fretboard instances
              const fretboardId = `routine-fretboard-${slideOutResource.id}`
              const sectionFretboardId = `routine-section-fretboard-${slideOutResource.id}`

              // Update Redux state - React will handle re-rendering automatically
              updateFretboardConfig(fretboardId, updatedContent, dispatch)
              updateFretboardConfig(
                sectionFretboardId,
                updatedContent,
                dispatch
              )
            }
          }
        } else {
          // Create new resource
          if (!resourceData.name || !resourceData.resourceType) {
            throw new Error('Name and resource type are required')
          }

          const currentRoutine = selectedRoutineRef.current

          if (!currentRoutine) {
            throw new Error('No current routine found')
          }

          // Check if this is a lesson layout widget that should be created at routine level
          const isLessonLayoutWidget =
            slideOutResource &&
            slideOutResource.id === 0 &&
            slideOutResource.parentId === currentRoutine.id &&
            (currentRoutine.config as any)?.layoutType === 'lesson_layout'

          console.log('handleSaveResource - Widget Creation Debug:', {
            slideOutResourceId: slideOutResource?.id,
            slideOutResourceParentId: slideOutResource?.parentId,
            currentRoutineId: currentRoutine.id,
            layoutType: (currentRoutine.config as any)?.layoutType,
            isLessonLayoutWidget,
            slideOutType,
            slideOutContentType
          })

          if (isLessonLayoutWidget) {
            // Create widget directly under the routine (for lesson layout reference widgets)
            console.log(
              'Creating lesson layout widget with parentId:',
              capturedParentId
            )
            await createContent({
              parentId: capturedParentId!, // Use captured parentId instead of currentRoutine.id
              name: resourceData.name!,
              description: resourceData.description,
              resourceType: resourceData.resourceType!,
              tags: resourceData.tags,
              config: resourceData.config as any
            })
          } else if (slideOutType === 'section') {
            // Create section - always use routine as parent
            const response = await createSection({
              parentId: currentRoutine.id,
              name: resourceData.name!,
              description: resourceData.description,
              resourceType: resourceData.resourceType!,
              tags: resourceData.tags,
              config: resourceData.config as any
            })

            // Automatically select the newly created section
            const newSectionId = response.id
            navigate(`/routines/${currentRoutine.id}/section/${newSectionId}`, {
              replace: true
            })
          } else {
            // For regular content creation, use the captured parentId directly
            if (!capturedParentId) {
              throw new Error('No parent ID found for content creation')
            }

            console.log(
              'Creating regular content with parentId:',
              capturedParentId
            )
            await createContent({
              parentId: capturedParentId,
              name: resourceData.name!,
              description: resourceData.description,
              resourceType: resourceData.resourceType!,
              tags: resourceData.tags,
              config: resourceData.config as any
            })

            // If it's a fretboard, sync the guitar state immediately with the real ID
            if (slideOutContentType === 'fretboard' && resourceData.config) {
              // The createContent thunk should update Redux state and the RoutineWidget
              // will detect the content change and sync fretboard configs automatically
              // Note: The RoutineWidget's useEffect will handle syncing all fretboard configs
              // when contentIds change, so no manual sync needed here
            }
          }

          // Don't reload all routines - the createContent/createSection thunks should update Redux state
          // await getRoutines() // Removed to prevent full reload
        }

        // Close the slide-out after successful save
        setSlideOutOpen(false)
        setSlideOutResource(null)
        setSlideOutType('content')
        setSlideOutContentType('')
        setSlideOutActiveTab(0)
      } catch (error) {
        console.error('Error saving resource:', error)
        // You might want to show an error message to the user here
      }
    },
    [
      slideOutResource,
      slideOutType,
      slideOutContentType,
      parentId,
      navigate,
      dispatch,
      updateResource,
      saveContentChanges,
      createSection,
      createContent,
      syncFretboardConfig,
      getRoutines
    ]
  )

  const handleDeleteResource = useCallback(
    async (resourceId: number) => {
      try {
        const currentRoutine = selectedRoutineRef.current
        if (!currentRoutine) {
          throw new Error('No current routine found')
        }

        // Check if this is a lesson layout widget (routine-level) or section content
        const isLessonLayoutWidget =
          slideOutResource &&
          slideOutResource.parentId === currentRoutine.id &&
          (currentRoutine.config as any)?.layoutType === 'lesson_layout'

        console.log('handleDeleteResource - Delete Debug:', {
          resourceId,
          slideOutResourceParentId: slideOutResource?.parentId,
          currentRoutineId: currentRoutine.id,
          layoutType: (currentRoutine.config as any)?.layoutType,
          isLessonLayoutWidget,
          slideOutType,
          slideOutContentType
        })

        // If it's a fretboard, clean up the guitar state first
        if (slideOutResource && slideOutContentType === 'fretboard') {
          // Remove fretboard instances from Redux guitar state
          const fretboardId = `routine-fretboard-${resourceId}`
          const sectionFretboardId = `routine-section-fretboard-${resourceId}`

          dispatch(removeInstance(fretboardId))
          dispatch(removeInstance(sectionFretboardId))
        }

        // For content deletion, we need both contentId and resourceId
        // The contentId is the string version of the resourceId
        await deleteContent(String(resourceId), resourceId)

        console.log('handleDeleteResource - Successfully deleted:', {
          resourceId,
          isLessonLayoutWidget
        })

        // Close the slide-out after successful deletion
        setSlideOutOpen(false)
        setSlideOutResource(null)
        setSlideOutType('content')
        setSlideOutContentType('')
        setSlideOutActiveTab(0)
      } catch (error) {
        console.error('handleDeleteResource - error:', error)
        throw error
      }
    },
    [
      deleteContent,
      slideOutResource,
      slideOutContentType,
      slideOutType,
      dispatch
    ]
  )

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Typography>
          {routineId ? 'Loading routine...' : 'Loading routines...'}
        </Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Typography color='error'>Error loading routines: {error}</Typography>
      </Box>
    )
  }

  // Always render the routine view to maintain hook order consistency
  // Pass safe defaults when no routine is selected
  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        pt: 2,
        pl: 5,
        pr: 0,
        height: selectedRoutine ? 'calc(100vh - 64px)' : 'auto', // Full height for routine view, auto for list view
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Show routine widget if a routine is selected, otherwise show routines list */}
      {selectedRoutine ? (
        <>
          {/* Only render RoutineHeader when a routine is selected */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            <RoutineWidget
              key={`routine-${selectedRoutine.id}`}
              resourceId={selectedRoutine.id}
              isEditable={true}
              onEditWidget={handleEditWidget}
              onDeleteWidget={handleDeleteWidget}
              onSectionSelect={handleSectionSelect}
              initialSectionId={selectedSectionId}
            />
          </Box>

          {/* Resource Slide-Out */}
          <ResourceSlideOut
            open={slideOutOpen}
            onClose={() => setSlideOutOpen(false)}
            resourceType={slideOutType}
            contentType={slideOutContentType}
            resource={slideOutResource}
            routineId={selectedRoutine.id}
            parentId={parentId || undefined}
            onSave={handleSaveResource}
            onDelete={slideOutResource ? handleDeleteResource : undefined}
            activeTab={slideOutActiveTab}
          />
        </>
      ) : (
        // Show routines list when no routine is selected
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3
            }}
          >
            <Box>
              <Typography variant='h4'>Practice Routines</Typography>
              <Typography variant='body1' color='text.secondary' sx={{ mt: 1 }}>
                Organize your practice sessions with custom routines
              </Typography>
            </Box>
            <Button
              variant='contained'
              startIcon={<AddIcon />}
              onClick={() => setIsCreateDialogOpen(true)}
            >
              New Routine
            </Button>
          </Box>

          {routines.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '60vh',
                textAlign: 'center',
                px: 3
              }}
            >
              <Typography variant='h5' gutterBottom>
                No practice routines yet
              </Typography>
              <Typography
                variant='body1'
                color='text.secondary'
                sx={{ maxWidth: 600, mb: 4 }}
              >
                Create your first practice routine to organize your guitar
                practice sessions. Add audio, video, fretboards, and more to
                build comprehensive practice routines.
              </Typography>
              <Button
                variant='contained'
                startIcon={<AddIcon />}
                onClick={() => setIsCreateDialogOpen(true)}
                size='large'
              >
                Create Your First Routine
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {routines.map(routine => (
                <Grid
                  key={routine.id}
                  sx={{
                    width: { xs: '100%', sm: '50%', md: '33.33%', lg: '25%' }
                  }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      cursor: 'pointer',
                      '&:hover': {
                        boxShadow: 4
                      }
                    }}
                    onClick={() => handleRoutineClick(routine)}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant='h6' gutterBottom>
                        {routine.name}
                      </Typography>
                      {routine.description && (
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ mb: 2 }}
                        >
                          {routine.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {routine.tags?.map(tag => (
                          <Chip
                            key={tag}
                            label={tag}
                            size='small'
                            variant='outlined'
                          />
                        ))}
                      </Box>
                    </CardContent>
                    <CardActions
                      sx={{ justifyContent: 'space-between', px: 2, pb: 1 }}
                    >
                      <Button
                        variant='contained'
                        startIcon={<PlayArrowIcon />}
                        size='small'
                        onClick={e => {
                          e.stopPropagation()
                          handleRoutineClick(routine)
                        }}
                      >
                        Practice
                      </Button>
                      <Tooltip title='Delete Routine'>
                        <IconButton
                          size='small'
                          onClick={e => {
                            e.stopPropagation()
                            handleDeleteRoutine(routine.id)
                          }}
                          sx={{ color: 'error.main' }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Create/Edit Routine Dialog */}
      <RoutineDialog
        open={isCreateDialogOpen || !!editingRoutine}
        onClose={() => {
          setIsCreateDialogOpen(false)
          setEditingRoutine(null)
        }}
        onSubmit={editingRoutine ? handleUpdateRoutine : handleCreateRoutine}
        routine={editingRoutine}
        loading={loading}
      />
    </Box>
  )
}
