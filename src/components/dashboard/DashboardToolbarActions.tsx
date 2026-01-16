/**
 * DashboardToolbarActions Component (Redux-connected)
 *
 * Redux-connected wrapper for DashboardToolbarActionsPure that handles data fetching
 * and state management.
 *
 * Usage:
 * <DashboardToolbarActions
 *   location={{ pathname: '/routines/1' }}
 *   navigate={handleNavigate}
 * />
 */

import React, { useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useRoutines } from 'hooks'
import {
  ResourceTypeName,
  ResourceInsertManifest,
  RoutineSectionConfig,
  RoutineConfig
} from '@fretstop/types'
import { RootState } from 'store'
import { DashboardToolbarActionsPure } from './DashboardToolbarActionsPure'

export interface DashboardToolbarActionsProps {
  location: { pathname: string }
  navigate: (path: string) => void
  showOnlyBreadcrumbs?: boolean
  showOnlyActions?: boolean
}

export const DashboardToolbarActions: React.FC<DashboardToolbarActionsProps> =
  React.memo(({ location, navigate, showOnlyBreadcrumbs, showOnlyActions }) => {
    const { createSection, createContent } = useRoutines()

    // Get routine data directly from Redux store which has full details
    const routineData = useSelector(
      (state: RootState) => state.routine.routines
    )
    const routineList = useSelector(
      (state: RootState) => state.routine.routineList
    )

    // Get audio data from Redux store
    const audioResources = useSelector(
      (state: RootState) => state.audio.resources
    )

    // Parse URL to get routineId and sectionId for callback
    const pathSegments = location.pathname.split('/').filter(Boolean)
    const routineIndex = pathSegments.indexOf('routines')
    const routineId =
      routineIndex >= 0 && pathSegments[routineIndex + 1]
        ? parseInt(pathSegments[routineIndex + 1])
        : null

    const sectionIndex = pathSegments.indexOf('section')
    const sectionId =
      sectionIndex >= 0 && pathSegments[sectionIndex + 1]
        ? parseInt(pathSegments[sectionIndex + 1])
        : null

    const selectedRoutine = routineId
      ? routineData[routineId] ||
        routineList.find((routine: any) => routine.id === routineId)
      : null

    const handleAddContent = useCallback(
      async (option: any) => {
        if (!selectedRoutine) return

        try {
          if (option.type === 'section') {
            const sectionData: ResourceInsertManifest<RoutineSectionConfig> = {
              parentId: selectedRoutine.id,
              name: `New Section ${Date.now()}`,
              description: 'A new section for organizing content',
              resourceType: ResourceTypeName.ROUTINE_SECTION,
              tags: [],
              config: {
                type: ResourceTypeName.ROUTINE_SECTION,
                children: [],
                id: `temp-${Date.now()}`
              }
            }

            await createSection(sectionData)
          } else if (option.type === 'content' && option.contentType) {
            const parentId = sectionId || selectedRoutine.id

            const contentData: ResourceInsertManifest<RoutineConfig> = {
              parentId: parentId,
              name: option.label || 'New Content',
              description: option.description || '',
              resourceType: ResourceTypeName.ROUTINE,
              tags: [],
              config: {
                type: ResourceTypeName.ROUTINE,
                id: `temp-${Date.now()}`
              }
            }

            await createContent(contentData)
          }
        } catch (error) {
          console.error('Error adding content:', error)
        }
      },
      [selectedRoutine, sectionId, createSection, createContent]
    )

    return (
      <DashboardToolbarActionsPure
        location={location}
        navigate={navigate}
        showOnlyBreadcrumbs={showOnlyBreadcrumbs}
        showOnlyActions={showOnlyActions}
        routineData={routineData}
        routineList={routineList}
        audioResources={audioResources}
        onAddContent={handleAddContent}
      />
    )
  })

DashboardToolbarActions.displayName = 'DashboardToolbarActions'
