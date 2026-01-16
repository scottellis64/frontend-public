import React from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Collapse,
  Tooltip
} from '@mui/material'
import { ChevronLeft as ChevronLeftIcon } from '@mui/icons-material'
import { RoutineNavigator } from './RoutineNavigator'
import { RoutineNavigatorSection } from 'types'

export interface RoutineSidebarProps {
  routineTitle: string
  routineDescription?: string
  sections: RoutineNavigatorSection[]
  onSectionClick?: (sectionId: string) => void
  className?: string
  isExpanded?: boolean
  onToggle?: () => void
}

export const RoutineSidebar: React.FC<RoutineSidebarProps> = ({
  routineTitle,
  routineDescription,
  sections,
  onSectionClick,
  className,
  isExpanded = true,
  onToggle
}) => {
  const handleToggle = () => {
    onToggle?.()
  }

  return (
    <Box
      className={className}
      sx={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Collapse in={isExpanded} orientation='horizontal'>
        <Box
          sx={{
            width: 280,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper'
          }}
        >
          {/* Header Card */}
          <Card
            sx={{
              m: 2,
              mb: 1,
              boxShadow: 2,
              marginTop: 0
            }}
          >
            <CardContent
              sx={{
                p: 2,
                pb: '16px !important'
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  mb: 1
                }}
              >
                <Typography
                  variant='h6'
                  sx={{
                    fontWeight: 600,
                    color: 'primary.main',
                    flex: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {routineTitle}
                </Typography>
                <Tooltip title='Hide sidebar'>
                  <IconButton
                    size='small'
                    onClick={handleToggle}
                    sx={{ ml: 1 }}
                  >
                    <ChevronLeftIcon fontSize='small' />
                  </IconButton>
                </Tooltip>
              </Box>

              {routineDescription && (
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    lineHeight: 1.4
                  }}
                >
                  {routineDescription}
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Navigator */}
          <Box sx={{ flex: 1, overflow: 'auto', px: 2, pb: 2 }}>
            <RoutineNavigator
              sections={sections}
              onSectionClick={onSectionClick}
              condensed={true}
              hideDescriptions={true}
            />
          </Box>
        </Box>
      </Collapse>
    </Box>
  )
}
