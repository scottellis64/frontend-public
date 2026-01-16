import React, { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  Divider
} from '@mui/material'
import {
  Edit as EditIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon
} from '@mui/icons-material'
import { ProfileEditor } from '../profile'
import { ProfileEditData } from 'types'
import { useAuthentication } from 'hooks'

interface CustomAccountDialogProps {
  open: boolean
  onClose: () => void
  user: any
}

export const CustomAccountDialog: React.FC<CustomAccountDialogProps> = ({
  open,
  onClose,
  user
}) => {
  const { handleSignOut, handleProfileSave, profileImage } = useAuthentication()
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false)

  const handleSignOutClick = async () => {
    try {
      await handleSignOut()
      onClose()
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  // Use complete user data from Redux state for consistency (now camelCase)
  const currentProfile: ProfileEditData = {
    userName: user?.userName || '',
    email: user?.email || '',
    firstName: user?.firstName || '',
    middleName: user?.middleName || '',
    lastName: user?.lastName || '',
    middleNamePreferred: user?.middleNamePreferred || false,
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zip: user?.zip || '',
    country: user?.country || '',
    avatar: profileImage
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
        <DialogTitle>
          <Box display='flex' alignItems='center' gap={2}>
            <Avatar
              src={profileImage || undefined}
              sx={{
                width: 48,
                height: 48,
                fontSize: '1.5rem',
                bgcolor: 'primary.main'
              }}
            >
              {currentProfile.userName?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
            <Box>
              <Typography variant='h6'>{currentProfile.userName}</Typography>
              <Typography variant='body2' color='text.secondary'>
                {currentProfile.email}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        <DialogContent>
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={() => setIsProfileEditorOpen(true)}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <EditIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary='Edit Profile'
                  secondary='Update your profile information and avatar'
                />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'secondary.main' }}>
                    <SettingsIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary='Settings'
                  secondary='Manage your account settings'
                />
              </ListItemButton>
            </ListItem>

            <Divider sx={{ my: 1 }} />

            <ListItem disablePadding>
              <ListItemButton
                onClick={handleSignOutClick}
                sx={{ color: 'error.main' }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: 'error.main' }}>
                    <LogoutIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary='Sign Out'
                  secondary='Sign out of your account'
                />
              </ListItemButton>
            </ListItem>
          </List>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Close</Button>
        </DialogActions>
      </Dialog>

      <ProfileEditor
        open={isProfileEditorOpen}
        onClose={() => setIsProfileEditorOpen(false)}
        onSave={handleProfileSave}
        currentProfile={currentProfile}
      />
    </>
  )
}
