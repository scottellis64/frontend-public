/**
 * DashboardToolbarActionsPure Component (Pure)
 *
 * A pure component for rendering dashboard toolbar breadcrumbs and actions.
 * Displays breadcrumbs for navigation and action buttons for adding content.
 *
 * This is a pure component that receives all data via props. Use DashboardToolbarActions
 * for the Redux-connected version.
 *
 * Usage:
 * <DashboardToolbarActionsPure
 *   location={{ pathname: '/routines/1' }}
 *   navigate={handleNavigate}
 *   routineData={{ 1: { id: 1, name: 'My Routine', children: [] } }}
 *   audioResources={[]}
 *   onAddContent={handleAddContent}
 * />
 */

import React, { useMemo } from 'react'
import { Breadcrumb, AddContentDropdown } from 'components'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import AudioFileIcon from '@mui/icons-material/AudioFile'
import { Box } from '@mui/material'

export interface DashboardToolbarActionsPureProps {
  location: { pathname: string }
  navigate: (path: string) => void
  showOnlyBreadcrumbs?: boolean
  showOnlyActions?: boolean
  /** Routine data keyed by routine ID */
  routineData: Record<number, any>
  /** List of routines */
  routineList: any[]
  /** Audio resources */
  audioResources: any[]
  /** Callback for adding content */
  onAddContent: (option: any) => void
}

export const DashboardToolbarActionsPure: React.FC<
  DashboardToolbarActionsPureProps
> = React.memo(
  ({
    location,
    navigate,
    showOnlyBreadcrumbs,
    showOnlyActions,
    routineData,
    routineList,
    audioResources,
    onAddContent
  }) => {
    // Parse routineId and sectionId from pathname since params has wildcard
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

    // Parse audioId from pathname
    const audioIndex = pathSegments.indexOf('audio')
    const audioId =
      audioIndex >= 0 && pathSegments[audioIndex + 1]
        ? parseInt(pathSegments[audioIndex + 1])
        : null

    // Try to get routine from both sources - routineData has full details with children
    const selectedRoutine = routineId
      ? routineData[routineId] ||
        routineList.find((routine: any) => routine.id === routineId)
      : null

    // Get selected audio file
    const selectedAudio = audioId
      ? audioResources.find((audio: any) => audio.id === audioId)
      : null

    // Determine if we're on a routines page
    const isRoutinePage = location.pathname.startsWith('/routines')
    // Show the Add Content button if we're on a specific routine page (even if data isn't loaded yet)
    // The routine data will be loaded by RoutineWidget's useRoutineEditing hook
    const isSpecificRoutine = isRoutinePage && routineId !== null

    // Determine if we're on an audio page
    const isAudioPage = location.pathname.startsWith('/audio')
    const isSpecificAudio = isAudioPage && audioId && selectedAudio

    // Find the selected section if we're in a section
    const selectedSection = useMemo(() => {
      if (!selectedRoutine || !sectionId) {
        return null
      }

      // Look for the section in the routine's children
      if (selectedRoutine.children) {
        const found = selectedRoutine.children.find(
          (child: any) => child.id === sectionId
        )
        return found || null
      }

      return null
    }, [selectedRoutine, sectionId])

    // Render breadcrumbs for routine pages
    const renderRoutineBreadcrumbs = useMemo(() => {
      if (!isSpecificRoutine) return null

      const breadcrumbItems = [
        {
          label: 'Practice Routines',
          onClick: () => navigate('/routines')
        },
        {
          label: selectedRoutine?.name || 'Loading...',
          icon: <FitnessCenterIcon fontSize='small' />,
          onClick: () => navigate(`/routines/${routineId}`)
        }
      ]

      // Add section breadcrumb if we're viewing a specific section
      if (selectedSection) {
        breadcrumbItems.push({
          label: selectedSection.name || 'Section',
          onClick: () => {} // No-op since this is the current page
        })
      }

      return <Breadcrumb items={breadcrumbItems} showHomeIcon={true} />
    }, [
      isSpecificRoutine,
      selectedRoutine,
      selectedSection,
      routineId,
      navigate
    ])

    // Render breadcrumbs for audio pages
    const renderAudioBreadcrumbs = useMemo(() => {
      if (!isSpecificAudio) return null

      const breadcrumbItems = [
        {
          label: 'Audio',
          onClick: () => navigate('/audio')
        },
        {
          label: selectedAudio.name || 'Loading...',
          icon: <AudioFileIcon fontSize='small' />,
          onClick: () => {} // No-op since this is the current page
        }
      ]

      return <Breadcrumb items={breadcrumbItems} showHomeIcon={true} />
    }, [isSpecificAudio, selectedAudio, navigate])

    // Combine breadcrumbs
    const renderBreadcrumbs = useMemo(() => {
      return renderRoutineBreadcrumbs || renderAudioBreadcrumbs
    }, [renderRoutineBreadcrumbs, renderAudioBreadcrumbs])

    // Render add content button for specific routine pages
    const renderAddContent = useMemo(() => {
      if (!isSpecificRoutine) return null

      // Disable button while routine is loading
      const isDisabled = !selectedRoutine

      return (
        <AddContentDropdown
          onSelect={onAddContent}
          disabled={isDisabled}
          variant='contained'
          size='medium'
        />
      )
    }, [isSpecificRoutine, onAddContent, selectedRoutine])

    // Don't render anything if not on a relevant page
    if (!isRoutinePage) return null

    // Return only breadcrumbs if requested
    if (showOnlyBreadcrumbs) {
      return renderBreadcrumbs
    }

    // Return only actions if requested
    if (showOnlyActions) {
      return renderAddContent
    }

    // Return both (default behavior)
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          ml: 3 // Left margin to offset from the left header content
        }}
      >
        {renderBreadcrumbs}
        {renderAddContent}
      </Box>
    )
  }
)

DashboardToolbarActionsPure.displayName = 'DashboardToolbarActionsPure'
