/**
 * RoutineWidget Component (Redux-connected)
 *
 * A Redux-connected widget for displaying and editing complete practice routines.
 * This component includes a collapsible sidebar with navigation to routine sections.
 *
 * This is the Redux wrapper around RoutineWidgetPure. Use this component in your
 * application. Use RoutineWidgetPure directly for testing or in non-Redux contexts.
 *
 * Key features:
 * - Collapsible sidebar with RoutineNavigator
 * - Displays content from the default section
 * - Integration with routine sections
 * - Redux integration for routine data and guitar instances
 *
 * Usage:
 * <RoutineWidget resourceId={123} isEditable={true} />
 */

import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useRoutineEditing } from 'hooks'
import { updateEditingContent, RootState, AppDispatch } from 'store'
import { ResourceManifest } from '@fretstop/types'
import { RoutineWidgetPure } from './RoutineWidgetPure'

export interface RoutineWidgetProps {
  resourceId: number
  isEditable?: boolean
  className?: string
  onEditWidget?: (widgetResource: ResourceManifest) => void
  onDeleteWidget?: (widgetId: string) => void
  onSectionSelect?: (sectionId: number | null) => void
  initialSectionId?: number | null
}

export const RoutineWidget: React.FC<RoutineWidgetProps> = React.memo(
  ({
    resourceId,
    isEditable = false,
    className,
    onEditWidget,
    onDeleteWidget,
    onSectionSelect,
    initialSectionId
  }) => {
    const dispatch = useDispatch<AppDispatch>()

    // Get routine data from Redux
    const { routine, isEditing, loading, error } = useRoutineEditing(resourceId)

    // Get guitar instances from Redux
    const guitarInstances = useSelector(
      (state: RootState) => state.guitar.instances
    )

    // Callback for updating editing content
    const handleUpdateEditingContent = useCallback(
      (params: { routineId: number; contentId: number; changes: any }) => {
        dispatch(
          updateEditingContent({
            routineId: params.routineId,
            contentId: params.contentId.toString(),
            changes: params.changes
          })
        )
      },
      [dispatch]
    )

    return (
      <RoutineWidgetPure
        routine={routine}
        isEditing={isEditing}
        loading={loading}
        error={error}
        guitarInstances={guitarInstances}
        resourceId={resourceId}
        isEditable={isEditable}
        className={className}
        onEditWidget={onEditWidget}
        onDeleteWidget={onDeleteWidget}
        onSectionSelect={onSectionSelect}
        initialSectionId={initialSectionId}
        onUpdateEditingContent={handleUpdateEditingContent}
      />
    )
  }
)
