import React, { useState } from 'react'
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography
} from '@mui/material'
import {
  Edit as EditIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon
} from '@mui/icons-material'
import { AvatarRenderer } from '../avatar/AvatarRenderer'

interface CustomAccountWidgetProps {
  user: any
  onProfileEdit: () => void
  onSignOut: () => Promise<void>
}

export const CustomAccountWidget: React.FC<CustomAccountWidgetProps> =
  React.memo(({ user, onProfileEdit, onSignOut }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
      setAnchorEl(null)
    }

    const handleSignOutClick = async () => {
      try {
        await onSignOut()
        handleClose()
      } catch (error) {
        console.error('Sign out error:', error)
      }
    }

    const handleProfileEdit = () => {
      onProfileEdit()
      handleClose()
    }

    // Improved display name logic with better fallbacks
    const displayName =
      user?.user_name ||
      user?.first_name ||
      user?.email?.split('@')[0] ||
      'User'

    return (
      <>
        <IconButton
          onClick={handleClick}
          sx={{
            padding: 0,
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.08)'
            }
          }}
        >
          <AvatarRenderer
            avatar={user?.avatar}
            fallback={displayName}
            size={32}
            sx={{
              bgcolor: 'primary.main'
            }}
          />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right'
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right'
          }}
          PaperProps={{
            sx: {
              minWidth: 200,
              mt: 1
            }
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
              {displayName}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {user?.email || ''}
            </Typography>
          </Box>

          <Divider />

          <MenuItem onClick={handleProfileEdit}>
            <ListItemIcon>
              <EditIcon fontSize='small' />
            </ListItemIcon>
            <ListItemText>Edit Profile</ListItemText>
          </MenuItem>

          <MenuItem>
            <ListItemIcon>
              <SettingsIcon fontSize='small' />
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </MenuItem>

          <Divider />

          <MenuItem onClick={handleSignOutClick} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <LogoutIcon fontSize='small' color='error' />
            </ListItemIcon>
            <ListItemText>Sign Out</ListItemText>
          </MenuItem>
        </Menu>
      </>
    )
  })
