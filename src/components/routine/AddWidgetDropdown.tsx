import React, { useState } from 'react'
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material'
import {
  Add as AddIcon,
  MusicNote as FretboardIcon,
  VideoLibrary as VideoIcon,
  Audiotrack as AudioIcon,
  Description as TabIcon,
  Lyrics as LyricsIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Piano as ChordChartIcon
} from '@mui/icons-material'

import { ResourceContentType, ResourceTypeName } from '@fretstop/types'
import { ContentTypeOption } from 'types'

// Widget-only content options (no sections, routine, or routine_section)
const WIDGET_CONTENT_OPTIONS: ContentTypeOption[] = [
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.CHORD_CHART,
    label: 'Chord Chart',
    icon: <ChordChartIcon />,
    description: 'Interactive chord chart and chord diagrams'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.FRETBOARD,
    label: 'Fretboard',
    icon: <FretboardIcon />,
    description: 'Interactive guitar fretboard for scales and chords'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.VIDEO,
    label: 'Video',
    icon: <VideoIcon />,
    description: 'Embed a video lesson or performance'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.AUDIO,
    label: 'Audio',
    icon: <AudioIcon />,
    description: 'Add audio tracks for backing or reference'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.TAB_EDITOR,
    label: 'Tab',
    icon: <TabIcon />,
    description: 'Guitar tab notation'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.LYRICS_VIEWER,
    label: 'Lyrics',
    icon: <LyricsIcon />,
    description: 'Song lyrics with chord annotations'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.IMAGE,
    label: 'Image',
    icon: <ImageIcon />,
    description: 'Add images, charts, or diagrams'
  },
  {
    resourceContentType: ResourceContentType.CONTENT,
    resourceType: ResourceTypeName.PDF,
    label: 'PDF',
    icon: <PdfIcon />,
    description: 'Upload PDF documents or sheet music'
  }
]

interface AddWidgetDropdownProps {
  onSelect: (option: ContentTypeOption) => void
  disabled?: boolean
  variant?: 'contained' | 'outlined' | 'text'
  size?: 'small' | 'medium' | 'large'
  startIcon?: React.ReactNode
}

export const AddWidgetDropdown: React.FC<AddWidgetDropdownProps> = ({
  onSelect,
  disabled = false,
  variant = 'contained',
  size = 'medium',
  startIcon = <AddIcon />
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleSelect = (option: ContentTypeOption) => {
    onSelect(option)
    handleClose()
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        startIcon={startIcon}
        onClick={handleClick}
        disabled={disabled}
        aria-controls={open ? 'add-widget-menu' : undefined}
        aria-haspopup='true'
        aria-expanded={open ? 'true' : undefined}
      >
        Add Widget
      </Button>
      <Menu
        id='add-widget-menu'
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'add-widget-button',
          sx: { minWidth: 280 }
        }}
        PaperProps={{
          sx: { maxHeight: 400 }
        }}
      >
        {WIDGET_CONTENT_OPTIONS.map((option, index) => (
          <React.Fragment
            key={`${option.resourceType}-${option.resourceContentType || 'widget'}`}
          >
            <MenuItem
              onClick={() => handleSelect(option)}
              sx={{
                py: 1.5,
                px: 2,
                '&:hover': {
                  backgroundColor: 'action.hover'
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{option.icon}</ListItemIcon>
              <ListItemText
                primary={option.label}
                secondary={option.description}
                primaryTypographyProps={{
                  variant: 'body1',
                  fontWeight: 500
                }}
                secondaryTypographyProps={{
                  variant: 'body2',
                  color: 'text.secondary'
                }}
              />
            </MenuItem>
            {index < WIDGET_CONTENT_OPTIONS.length - 1 && (
              <Divider sx={{ my: 0.5 }} />
            )}
          </React.Fragment>
        ))}
      </Menu>
    </>
  )
}
