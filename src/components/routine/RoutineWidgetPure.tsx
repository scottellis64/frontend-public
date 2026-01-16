/**
 * RoutineWidget Component (Pure)
 *
 * A pure widget for displaying and editing complete practice routines. This component
 * includes a collapsible sidebar with navigation to routine sections.
 *
 * This is a pure component that receives all data via props. Use RoutineWidget
 * (which wraps this component) for the Redux-connected version.
 *
 * Key features:
 * - Collapsible sidebar with RoutineNavigator
 * - Displays content from the default section
 * - Integration with routine sections
 *
 * Usage:
 * <RoutineWidgetPure
 *   routine={routine}
 *   isEditing={false}
 *   loading={false}
 *   error={null}
 *   guitarInstances={guitarInstances}
 *   resourceId={123}
 *   isEditable={true}
 *   onUpdateEditingContent={handleUpdate}
 * />
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { Box, Typography } from '@mui/material'
import {
  ResourceConfigManifest,
  ResourceManifest,
  ResourceTypeName,
  VideoConfig,
  AudioConfig
} from '@fretstop/types'
import { RoutineNavigatorSection } from 'types'
import { RoutineSidebar } from './RoutineSidebar'
import { ContentRenderer } from './shared'
import { SplitLayoutWidget, Widget } from './SplitLayoutWidget'
import { EmptySectionContentRedux } from './EmptySectionContentRedux'

export interface RoutineWidgetPureProps {
  /** The routine data */
  routine: ResourceManifest | null
  /** Whether the routine is in editing mode */
  isEditing: boolean
  /** Loading state */
  loading: boolean
  /** Error message */
  error: string | null
  /** Guitar instances from Redux */
  guitarInstances: Record<string, any>
  /** ID of the routine resource */
  resourceId: number
  /** Whether the routine is editable */
  isEditable?: boolean
  /** Callback for editing a widget */
  onEditWidget?: (widgetResource: ResourceManifest) => void
  /** Callback for deleting a widget */
  onDeleteWidget?: (widgetId: string) => void
  /** Callback for section selection */
  onSectionSelect?: (sectionId: number | null) => void
  /** Initial section ID to display */
  initialSectionId?: number | null
  /** Callback for updating editing content */
  onUpdateEditingContent: (params: {
    routineId: number
    contentId: number
    changes: any
  }) => void
  /** Optional class name */
  className?: string
}

export const RoutineWidgetPure: React.FC<RoutineWidgetPureProps> = React.memo(
  ({
    routine,
    isEditing,
    loading,
    error,
    guitarInstances,
    resourceId,
    isEditable = false,
    onEditWidget,
    onDeleteWidget,
    onSectionSelect,
    initialSectionId,
    onUpdateEditingContent
  }) => {
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(true)
    const hasInitializedRef = useRef(false)
    const renderCountRef = useRef(0)
    const prevHookParamsRef = useRef<{
      resourceId: number
      effectiveSectionId: number | undefined
    } | null>(null)
    const prevDepsRef = useRef<any>(null)

    // Debug render count and dependencies
    renderCountRef.current += 1

    // Manage section state internally to prevent unnecessary re-renders
    const [internalSectionId, setInternalSectionId] = useState<
      number | undefined
    >(() => {
      // Only use initialSectionId for the initial state, then ignore it
      if (!hasInitializedRef.current && initialSectionId) {
        hasInitializedRef.current = true
        return initialSectionId
      }
      return undefined
    })

    // Track dependency changes for debugging
    const currentDeps = {
      resourceId,
      onEditWidget: !!onEditWidget,
      onSectionSelect: !!onSectionSelect,
      initialSectionId
    }

    const depsChanged =
      JSON.stringify(currentDeps) !== JSON.stringify(prevDepsRef.current || {})

    if (depsChanged) {
      prevDepsRef.current = currentDeps
    }

    // Use the internal section ID for all operations
    const stableSectionId = useMemo(() => {
      const sectionId = internalSectionId
      return sectionId
    }, [internalSectionId])

    // Use stableSectionId directly as effectiveSectionId
    const effectiveSectionId = stableSectionId

    // Check if hook parameters have changed
    const currentHookParams = { resourceId, effectiveSectionId }
    const paramsChanged =
      JSON.stringify(currentHookParams) !==
      JSON.stringify(prevHookParamsRef.current)

    if (paramsChanged) {
      prevHookParamsRef.current = currentHookParams
    }

    // Derive selectedSectionId from the stable value for internal use
    const selectedSectionId = stableSectionId ? String(stableSectionId) : null

    // Reset initialization flag when resourceId changes (new routine)
    useEffect(() => {
      hasInitializedRef.current = false
      // Set the internal section ID to initialSectionId or undefined in one call
      setInternalSectionId(initialSectionId || undefined)
      if (initialSectionId) {
        hasInitializedRef.current = true
      }
    }, [resourceId, initialSectionId]) // Depend on both resourceId and initialSectionId

    // Auto-select default section if no section is selected and routine is loaded
    useEffect(() => {
      // Only run auto-selection if:
      // 1. We have a routine with children
      // 2. No section is currently selected
      // 3. We haven't already initialized
      // 4. We're not in the middle of a navigation (check if URL has a section)
      if (
        routine &&
        routine.children &&
        !internalSectionId &&
        !hasInitializedRef.current
      ) {
        // Check if the URL already has a section parameter to avoid conflicts
        const currentPath = window.location.pathname
        const hasSectionInUrl = currentPath.includes('/section/')

        if (hasSectionInUrl) {
          // URL already has a section, let the URL-based logic handle it
          console.log(
            'RoutineWidget - URL already has section, skipping auto-selection'
          )
          hasInitializedRef.current = true
          return
        }

        // Try to find the default section first
        const defaultSectionId = (routine.config as any)?.defaultSectionId

        if (defaultSectionId) {
          console.log(
            'RoutineWidget - Auto-selecting default section:',
            defaultSectionId
          )
          setInternalSectionId(defaultSectionId)
          hasInitializedRef.current = true
          onSectionSelect?.(defaultSectionId)
        } else {
          // Fallback to "Routine Overview" section
          const routineOverviewSection = routine.children.find(
            (child: ResourceManifest) => child.name === 'Routine Overview'
          )

          if (routineOverviewSection) {
            console.log(
              'RoutineWidget - Auto-selecting Routine Overview section:',
              routineOverviewSection.id
            )
            setInternalSectionId(routineOverviewSection.id)
            hasInitializedRef.current = true
            onSectionSelect?.(routineOverviewSection.id)
          }
        }
      }
    }, [routine, internalSectionId, onSectionSelect])

    // Extract sections from routine children
    const sections: RoutineNavigatorSection[] = useMemo(() => {
      // Start with empty array - no more hardcoded sections
      const routineSections: RoutineNavigatorSection[] = []

      // Add the actual routine sections from the database
      if (routine?.children) {
        const actualSections = routine.children
          .filter((child: ResourceManifest) => {
            // Filter for routine sections only
            const isSection =
              child.name &&
              child.resourceType === ResourceTypeName.ROUTINE_SECTION
            return isSection
          })
          .map((child: ResourceManifest) => ({
            id: String(child.id),
            title: child.name || 'Untitled Section',
            icon: 'practice',
            description: child.description || undefined,
            isActive: selectedSectionId === String(child.id)
          }))

        routineSections.push(...actualSections)
      }

      return routineSections
    }, [routine, selectedSectionId])

    // Update section active states when selectedSectionId changes
    const sectionsWithActiveState = useMemo(() => {
      return sections.map(section => ({
        ...section,
        isActive: selectedSectionId === section.id
      }))
    }, [sections, selectedSectionId])

    // Track previous displayContents to avoid unnecessary syncing
    const prevDisplayContentsRef = useRef<any[]>([])

    // Determine which content to display based on section selection
    const displayContents = useMemo(() => {
      // Filter contents based on the selected section
      if (selectedSectionId && routine?.children) {
        // Find the selected section
        const selectedSection = routine.children.find(
          (child: any) => String(child.id) === selectedSectionId
        )

        if (selectedSection?.children) {
          // Convert section children to content format
          const sectionContents = selectedSection.children
            .filter((child: ResourceManifest) => child.config)
            .map((child: ResourceManifest) => child)

          return sectionContents
        }
      }

      // For new routines or when no section content is found, check for routine-level content
      // This handles the case where content is added to the routine level but should be displayed
      if (routine?.children && routine.children.length > 0) {
        // Find routine-level content (children that are not sections)
        const routineLevelContent = routine.children
          .filter((child: ResourceManifest) => {
            // Filter out sections to only include content
            return (
              child.resourceType !== ResourceTypeName.ROUTINE_SECTION &&
              child.config
            )
          })
          .map((child: ResourceManifest) => child)

        if (routineLevelContent.length > 0) {
          return routineLevelContent
        }
      }

      // Fallback to empty array if no content found
      return []
    }, [selectedSectionId, routine]) // Remove contents dependency

    // Create a stable content IDs array for useEffect dependencies
    const contentIds = useMemo(() => {
      // Use displayContents directly since it's already memoized
      const ids = displayContents.map((c: any) => c.id).sort()
      return ids
    }, [displayContents])

    // Track the previous section ID to detect section switches
    const prevSectionIdRef2 = useRef<number | undefined>()

    // Update guitar state when content changes (for both main routine and section content)
    // Note: This effect would normally dispatch Redux actions, but we'll call the callback instead
    useEffect(() => {
      // Skip if still loading to prevent multiple effect calls during page refresh
      if (loading) {
        return
      }

      // Skip if there's no content to sync
      if (contentIds.length === 0) {
        return
      }

      // Skip if there's no displayContents to work with
      if (displayContents.length === 0) {
        return
      }

      // Skip if we're just switching sections with no content
      const isSectionSwitch = prevSectionIdRef2.current !== stableSectionId
      if (isSectionSwitch && contentIds.length === 0) {
        return
      }

      // Check if we're just switching sections
      const currentContentIds = contentIds.join(',')
      const prevContentIds = prevDisplayContentsRef.current
        .map((c: any) => c.id)
        .sort()
        .join(',')
      const contentIdsChanged = currentContentIds !== prevContentIds

      // Only sync if the actual content IDs changed, not just the section
      if (contentIdsChanged) {
        // Note: In the pure component, we don't sync fretboard config directly
        // This would be handled by the Redux wrapper if needed
        prevDisplayContentsRef.current = displayContents
      }

      // Update the section ID reference
      prevSectionIdRef2.current = stableSectionId
    }, [contentIds, loading, stableSectionId, displayContents])

    // Update editing content when fretboard state changes (for both main routine and section content)
    useEffect(() => {
      // Skip if still loading to prevent multiple effect calls during page refresh
      if (loading) {
        return
      }

      // Check if we're just switching sections with the same content
      const contentIdsChanged =
        JSON.stringify(contentIds) !==
        JSON.stringify(
          prevDisplayContentsRef.current.map((c: any) => c.id).sort()
        )

      // Only update if the actual content IDs changed, not just the section
      if (contentIdsChanged && isEditing) {
        displayContents.forEach((content: any) => {
          if (content.config?.config?.type === 'fretboard') {
            const fretboardId = `routine-fretboard-${content.id}`
            const fretboardState = guitarInstances[fretboardId]

            if (fretboardState) {
              // Update the editing content with the current fretboard state
              onUpdateEditingContent({
                routineId: resourceId,
                contentId: content.id,
                changes: {
                  config: {
                    ...content.config,
                    config: {
                      ...content.config.config,
                      ...fretboardState
                    }
                  }
                }
              })
            }
          }
        })
      }
    }, [
      contentIds,
      isEditing,
      resourceId,
      guitarInstances,
      loading,
      stableSectionId,
      displayContents,
      onUpdateEditingContent
    ])

    const handleWidgetInfo = useCallback(
      (/*contentId: string*/) => {
        // TODO: Implement widget information display
      },
      []
    )

    // Handle widget deletion for lesson layout tabs
    const handleDeleteWidget = useCallback(
      (widgetId: string) => {
        onDeleteWidget?.(widgetId)
      },
      [onDeleteWidget]
    )

    const handleWidgetSelect = useCallback((widgetId: string) => {
      // Using useCallback ensures the function reference is stable across re-renders.
      console.log('Widget selected:', widgetId)
    }, [])

    const handleSectionClick = useCallback(
      (sectionId: string) => {
        const newSectionId = parseInt(sectionId)

        // Don't update internal section state immediately - let the URL change trigger it
        // This prevents the double render issue

        // Notify parent component of section selection
        if (onSectionSelect) {
          onSectionSelect(newSectionId)
        }
      },
      [onSectionSelect] // Only depend on onSectionSelect
    )

    // Convert routine-level children to widgets (excluding sections) with proper memoization
    const routineWidgets: Widget[] = useMemo(() => {
      if (!routine?.children) return []

      return routine.children
        .filter((child: ResourceManifest) => {
          // Filter out sections to only include routine-level widgets
          return child.resourceType !== ResourceTypeName.ROUTINE_SECTION
        })
        .map((child: ResourceManifest) => ({
          id: String(child.id),
          parentRoutineId: resourceId,
          name: child.name,
          type: (child.config as any)?.type || 'widget',
          config: child.config,
          content: child.config
            ? {
                id: child.id,
                parentId: child.parentId,
                name: child.name,
                description: child.description || '',
                resourceType: child.resourceType,
                createdAt: child.createdAt,
                updatedAt: child.updatedAt,
                tags: child.tags || [],
                config: child.config
              }
            : undefined
        }))
    }, [routine?.children, resourceId])

    const handleConfigureWidget = useCallback(
      (contentId: string) => {
        if (onEditWidget && routine) {
          // Get layout type to determine context
          const layoutType =
            (routine?.config as any)?.layoutType || 'stacked_layout'

          // For lesson layout, check if this is a routine-level widget or section content
          if (layoutType === 'lesson_layout') {
            // First check if it's a routine-level widget
            const routineWidget = routineWidgets.find(w => w.id === contentId)
            if (routineWidget) {
              // This is a routine-level widget - parent should be the routine
              const resourceContent: ResourceManifest = {
                id: parseInt(contentId),
                name: routineWidget.name || '',
                description: routineWidget.content?.description || '',
                resourceType: ResourceTypeName.ROUTINE,
                parentId: resourceId, // Parent is the routine for lesson layout widgets
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                tags: [],
                config: routineWidget.content?.config as any
              }
              console.log('RoutineWidget - Editing routine-level widget:', {
                contentId,
                parentId: resourceId,
                layoutType
              })
              onEditWidget(resourceContent)
              return
            }
          }

          // Fallback to section content (for stacked layout or section content in lesson layout)
          const content = displayContents.find((c: any) => c.id === contentId)
          if (content) {
            // Determine the correct parent ID based on layout and context
            let parentId = null

            if (layoutType === 'lesson_layout') {
              // For lesson layout section content, parent should be the selected section
              // We need to find which section this content belongs to
              if (routine?.children) {
                const section = routine.children.find(
                  (child: ResourceManifest) => {
                    return (
                      child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                      child.children?.some(
                        (grandchild: ResourceManifest) =>
                          String(grandchild.id) === contentId
                      )
                    )
                  }
                )
                parentId = section ? section.id : null
              }
            } else {
              // For stacked layout, parent is typically the default section
              const defaultSection = routine?.children?.find(
                (child: ResourceManifest) => {
                  return (
                    child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                    (routine.config as any)?.defaultSectionId === child.id
                  )
                }
              )
              parentId = defaultSection ? defaultSection.id : null
            }

            const resourceContent: ResourceManifest = {
              id: parseInt(content.id),
              name: content.name || '',
              description: content.description || '',
              resourceType: ResourceTypeName.ROUTINE,
              parentId: parentId,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              tags: [],
              config: content.config as any
            }

            console.log('RoutineWidget - Editing section content:', {
              contentId,
              parentId,
              layoutType
            })
            onEditWidget(resourceContent)
          }
        }
      },
      [onEditWidget, routine, displayContents, routineWidgets, resourceId]
    )

    // Handle video selection from EmptySectionContent
    const handleVideoSelect = useCallback(
      (video: ResourceManifest<VideoConfig>) => {
        if (onEditWidget && routine) {
          // Get layout type to determine context
          const layoutType =
            (routine?.config as any)?.layoutType || 'stacked_layout'

          // Determine the correct parent ID based on layout and context
          let parentId = null

          if (layoutType === 'lesson_layout') {
            // For lesson layout, parent should be the selected section
            if (selectedSectionId && routine?.children) {
              const section = routine.children.find(
                (child: ResourceManifest) => {
                  return (
                    child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                    String(child.id) === selectedSectionId
                  )
                }
              )
              parentId = section ? section.id : null
            }
          } else {
            // For stacked layout, parent is typically the default section
            const defaultSection = routine?.children?.find(
              (child: ResourceManifest) => {
                return (
                  child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                  (routine.config as any)?.defaultSectionId === child.id
                )
              }
            )
            parentId = defaultSection ? defaultSection.id : null
          }

          const resourceContent: ResourceManifest<VideoConfig> = {
            id: 0, // Will be set when created
            name: video.name || 'Video',
            description: video.description || '',
            resourceType: ResourceTypeName.VIDEO_PLAYER,
            parentId: parentId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tags: video.tags || [],
            config: {
              type: ResourceTypeName.VIDEO_PLAYER,
              videoS3Key: video.config?.s3Key,
              thumbnailS3Key: video.config?.thumbnailS3Key,
              audioS3Key: video.config?.audioS3Key,
              // Use the generated URLs from API
              videoUrl: video.config?.videoUrl,
              thumbnailUrl: video.config?.thumbnailUrl,
              audioUrl: video.config?.audioUrl
            } as any
          }

          console.log('RoutineWidget - Adding video content:', {
            videoId: video.id,
            parentId,
            layoutType
          })
          onEditWidget(resourceContent)
        }
      },
      [onEditWidget, routine, selectedSectionId]
    )

    // Handle audio selection from EmptySectionContent
    const handleAudioSelect = useCallback(
      (audio: any) => {
        if (onEditWidget && routine) {
          // Get layout type to determine context
          const layoutType =
            (routine?.config as any)?.layoutType || 'stacked_layout'

          // Determine the correct parent ID based on layout and context
          let parentId = null

          if (layoutType === 'lesson_layout') {
            // For lesson layout, parent should be the selected section
            if (selectedSectionId && routine?.children) {
              const section = routine.children.find(
                (child: ResourceManifest) => {
                  return (
                    child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                    String(child.id) === selectedSectionId
                  )
                }
              )
              parentId = section ? section.id : null
            }
          } else {
            // For stacked layout, parent is typically the default section
            const defaultSection = routine?.children?.find(
              (child: ResourceManifest) => {
                return (
                  child.resourceType === ResourceTypeName.ROUTINE_SECTION &&
                  (routine.config as any)?.defaultSectionId === child.id
                )
              }
            )
            parentId = defaultSection ? defaultSection.id : null
          }

          const resourceContent: ResourceManifest = {
            id: 0, // Will be set when created
            name: audio.name || 'Audio',
            description: audio.description || '',
            resourceType: ResourceTypeName.AUDIO_PLAYER,
            parentId: parentId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            tags: [],
            config: {
              type: ResourceTypeName.AUDIO_PLAYER,
              url: audio.s3_key
                ? `/api/resources/download-url?s3Key=${encodeURIComponent(
                    audio.s3_key
                  )}`
                : undefined
            } as any
          }

          console.log('RoutineWidget - Adding audio content:', {
            audioId: audio.id,
            parentId,
            layoutType
          })
          onEditWidget(resourceContent)
        }
      },
      [onEditWidget, routine, selectedSectionId]
    )

    // Debug logging for widget updates
    useEffect(() => {
      console.log('RoutineWidget - routineWidgets updated:', {
        count: routineWidgets.length,
        widgets: routineWidgets.map(w => ({
          id: w.id,
          name: w.name,
          type: w.type
        }))
      })
    }, [routineWidgets])

    // Early loading state to prevent flash
    if (loading || !routine) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <Typography>Loading routine...</Typography>
        </Box>
      )
    }

    if (error) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <Typography color='error'>Error loading routine: {error}</Typography>
        </Box>
      )
    }

    // Get layout type from routine config with proper fallback
    const layoutType = (routine?.config as any)?.layoutType || 'stacked_layout'

    // Render lesson layout with SplitLayoutWidget
    if (layoutType === 'lesson_layout') {
      return (
        <Box
          sx={{
            display: 'flex',
            height: '100%',
            minHeight: 0 // Allow flex children to shrink below content size
          }}
        >
          {/* Sidebar */}
          <RoutineSidebar
            routineTitle={routine.name}
            routineDescription={routine.description || undefined}
            sections={sectionsWithActiveState}
            onSectionClick={handleSectionClick}
            isExpanded={isSidebarExpanded}
            onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
          />

          {/* Main content area with SplitLayoutWidget */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              minHeight: 0 // Critical for proper flex shrinking
            }}
          >
            <SplitLayoutWidget
              key={`split-layout-${resourceId}-${routineWidgets.length}`} // Force re-render when widgets change
              routineId={resourceId}
              selectedSectionContent={displayContents}
              widgets={routineWidgets}
              onAddWidget={() => {
                // Fallback for the simple add widget button
                if (onEditWidget) {
                  const dummyWidget: ResourceManifest<ResourceConfigManifest> =
                    {
                      id: 0,
                      name: '',
                      description: '',
                      resourceType: ResourceTypeName.FRETBOARD,
                      parentId: resourceId,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                      config: {
                        id: `fretboard-${Date.now()}`,
                        type: ResourceTypeName.FRETBOARD
                      } as any,
                      tags: []
                    }
                  onEditWidget(dummyWidget)
                }
              }}
              onAddWidgetType={contentType => {
                // Add widget with specific type to routine level
                if (onEditWidget) {
                  const dummyWidget: ResourceManifest<ResourceConfigManifest> =
                    {
                      id: 0, // Will be set when created
                      name: '',
                      description: '',
                      resourceType: ResourceTypeName.FRETBOARD,
                      parentId: resourceId, // Parent is the routine, not a section

                      config: {
                        id: `${contentType}-${Date.now()}`,
                        type: contentType as ResourceTypeName
                      } as any,
                      tags: [],
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString()
                    }
                  onEditWidget(dummyWidget)
                }
              }}
              onWidgetSelect={handleWidgetSelect}
              onConfigureWidget={handleConfigureWidget}
              onWidgetInfo={handleWidgetInfo}
              onDeleteWidget={handleDeleteWidget}
              onVideoSelect={handleVideoSelect}
              onAudioSelect={handleAudioSelect}
              isEditing={isEditable} // Use isEditable for delete functionality
            />
          </Box>
        </Box>
      )
    }

    // Render default stacked layout
    return (
      <Box
        sx={{
          display: 'flex',
          height: '100%',
          minHeight: 0 // Allow flex children to shrink below content size
        }}
      >
        {/* Sidebar */}
        <RoutineSidebar
          routineTitle={routine.name}
          routineDescription={routine.description || undefined}
          sections={sectionsWithActiveState}
          onSectionClick={handleSectionClick}
          isExpanded={isSidebarExpanded}
          onToggle={() => setIsSidebarExpanded(!isSidebarExpanded)}
        />

        {/* Main content area */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minHeight: 0 // Critical for proper flex shrinking
          }}
        >
          {/* Always render main routine content area */}
          <Box
            sx={{
              flex: 1,
              p: 2,
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              paddingTop: 0
            }}
          >
            {displayContents.length > 0 ? (
              displayContents.map((content: any) => (
                <Box
                  key={content.id}
                  sx={{
                    width: '100%',
                    minHeight: '200px'
                  }}
                >
                  <ContentRenderer
                    content={content}
                    layoutType='stack'
                    isEditing={isEditing}
                    onConfigureWidget={handleConfigureWidget}
                    onWidgetInfo={handleWidgetInfo}
                    fretboardIdPrefix='routine-fretboard-'
                  />
                </Box>
              ))
            ) : (
              // Empty state when no content - show EmptySectionContentRedux
              <EmptySectionContentRedux
                onVideoSelect={handleVideoSelect}
                onAudioSelect={handleAudioSelect}
              />
            )}
          </Box>
        </Box>
      </Box>
    )
  }
)

RoutineWidgetPure.displayName = 'RoutineWidgetPure'
