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
  ViewList as SectionIcon,
  MusicNote as FretboardIcon,
  VideoLibrary as VideoIcon,
  Audiotrack as AudioIcon,
  Description as TabIcon,
  Lyrics as LyricsIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material'
import { ResourceTypeName } from '@fretstop/types'

// Define the content option interface for the new architecture
interface ContentOption {
  type: 'section' | 'content'
  label: string
  icon: React.ReactNode
  description: string
  contentType?: ResourceTypeName // Only for content type options
}

const CONTENT_OPTIONS: ContentOption[] = [
  {
    type: 'section',
    label: 'New Section',
    icon: <SectionIcon />,
    description: 'Create a new section to organize your routine'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.FRETBOARD,
    label: 'Fretboard',
    icon: <FretboardIcon />,
    description: 'Interactive guitar fretboard for scales and chords'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.VIDEO,
    label: 'Video',
    icon: <VideoIcon />,
    description: 'Embed a video lesson or performance'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.AUDIO,
    label: 'Audio',
    icon: <AudioIcon />,
    description: 'Add audio tracks for backing or reference'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.TAB_EDITOR,
    label: 'Tablature',
    icon: <TabIcon />,
    description: 'Guitar tablature or sheet music'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.LYRICS_VIEWER,
    label: 'Lyrics',
    icon: <LyricsIcon />,
    description: 'Song lyrics with chord annotations'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.IMAGE,
    label: 'Image',
    icon: <ImageIcon />,
    description: 'Add images, charts, or diagrams'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.PDF,
    label: 'PDF',
    icon: <PdfIcon />,
    description: 'Upload PDF documents or sheet music'
  },
  {
    type: 'content',
    contentType: ResourceTypeName.CHORD_CHART,
    label: 'Chord Chart',
    icon: <FretboardIcon />,
    description: 'Interactive chord charts and progressions'
  }
]

interface AddContentDropdownProps {
  onSelect: (option: ContentOption) => void
  disabled?: boolean
  variant?: 'text' | 'outlined' | 'contained'
  size?: 'small' | 'medium' | 'large'
  startIcon?: React.ReactNode
}

export const AddContentDropdown: React.FC<AddContentDropdownProps> = ({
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

  const handleSelect = (option: ContentOption) => {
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
        aria-controls={open ? 'add-content-menu' : undefined}
        aria-haspopup='true'
        aria-expanded={open ? 'true' : undefined}
      >
        Add Content
      </Button>
      <Menu
        id='add-content-menu'
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'add-content-button',
          sx: { minWidth: 280 }
        }}
        PaperProps={{
          sx: { maxHeight: 400 }
        }}
      >
        {CONTENT_OPTIONS.map((option, index) => (
          <React.Fragment
            key={`${option.type}-${option.contentType || 'section'}`}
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
            {index < CONTENT_OPTIONS.length - 1 && <Divider sx={{ my: 0.5 }} />}
          </React.Fragment>
        ))}
      </Menu>
    </>
  )
}
