import React, { useCallback } from 'react'
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Paper,
  Tooltip
} from '@mui/material'
import { OverridableComponent } from '@mui/material/OverridableComponent'
import { SvgIconTypeMap } from '@mui/material/SvgIcon'
import {
  PlayArrow as PlayIcon,
  VideoLibrary as VideoIcon,
  School as SchoolIcon,
  Info as IntroIcon,
  MusicNote as MusicIcon,
  Speed as SpeedIcon,
  Help as HelpIcon,
  Book as BookIcon,
  Assignment as AssignmentIcon,
  Star as StarIcon,
  Home as HomeIcon
} from '@mui/icons-material'
import { RoutineNavigatorSection } from 'types'

export interface RoutineNavigatorProps {
  sections: RoutineNavigatorSection[]
  onSectionClick?: (sectionId: string) => void
  className?: string
  condensed?: boolean
  hideDescriptions?: boolean
}

// Icon mapping for section types
const SECTION_ICONS: Record<
  string,
  OverridableComponent<SvgIconTypeMap<object, 'svg'>>
> = {
  introduction: IntroIcon,
  performance: PlayIcon,
  video: VideoIcon,
  lesson: SchoolIcon,
  technique: MusicIcon,
  speed: SpeedIcon,
  help: HelpIcon,
  theory: BookIcon,
  practice: AssignmentIcon,
  bonus: StarIcon,
  home: HomeIcon
}

// Default icon if the specified icon doesn't exist
const DefaultIcon = BookIcon

const getIconComponent = (iconName: string) => {
  const IconComponent = SECTION_ICONS[iconName.toLowerCase()]
  return IconComponent || DefaultIcon
}

export const RoutineNavigator: React.FC<RoutineNavigatorProps> = React.memo(
  ({
    sections,
    onSectionClick,
    className,
    condensed = true,
    hideDescriptions = true
  }) => {
    const handleSectionClick = useCallback(
      (sectionId: string) => {
        onSectionClick?.(sectionId)
      },
      [onSectionClick]
    )

    return (
      <Paper
        className={className}
        sx={{
          p: condensed ? 1.5 : 2,
          height: 'fit-content'
        }}
      >
        <List sx={{ p: 0 }}>
          {sections.map(section => {
            const IconComponent = getIconComponent(section.icon)

            const listItemContent = (
              <ListItemButton
                onClick={() => handleSectionClick(section.id)}
                selected={section.isActive}
                sx={{
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: section.isActive ? 'primary.main' : 'divider',
                  backgroundColor: section.isActive
                    ? 'primary.light'
                    : 'transparent',
                  py: condensed ? 1 : 1.5,
                  '&:hover': {
                    backgroundColor: section.isActive
                      ? 'primary.light'
                      : 'action.hover',
                    borderColor: 'primary.main'
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: condensed ? 32 : 40 }}>
                  <IconComponent
                    sx={{
                      color: section.isActive
                        ? 'primary.main'
                        : 'action.active',
                      fontSize: condensed ? '1.25rem' : '1.5rem'
                    }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      variant={condensed ? 'body2' : 'body1'}
                      sx={{
                        fontWeight: 500,
                        color: section.isActive
                          ? 'primary.main'
                          : 'text.primary',
                        minWidth: 'fit-content'
                      }}
                    >
                      {section.title}
                    </Typography>
                  }
                  secondary={
                    !hideDescriptions &&
                    section.description && (
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {section.description}
                      </Typography>
                    )
                  }
                />
              </ListItemButton>
            )

            return (
              <ListItem
                key={section.id}
                disablePadding
                sx={{
                  mb: condensed ? 0.5 : 1,
                  '&:last-child': { mb: 0 }
                }}
              >
                {hideDescriptions && section.description ? (
                  <Tooltip title={section.description} placement='right' arrow>
                    {listItemContent}
                  </Tooltip>
                ) : (
                  listItemContent
                )}
              </ListItem>
            )
          })}
        </List>

        {sections.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: condensed ? 2 : 3,
              color: 'text.secondary'
            }}
          >
            <Typography variant='body2'>No sections added yet</Typography>
            <Typography variant='caption'>
              Add sections to organize your routine
            </Typography>
          </Box>
        )}
      </Paper>
    )
  },
  (prevProps, nextProps) => {
    // Custom comparison to prevent unnecessary re-renders
    return (
      prevProps.sections === nextProps.sections &&
      prevProps.onSectionClick === nextProps.onSectionClick &&
      prevProps.className === nextProps.className &&
      prevProps.condensed === nextProps.condensed &&
      prevProps.hideDescriptions === nextProps.hideDescriptions
    )
  }
)
