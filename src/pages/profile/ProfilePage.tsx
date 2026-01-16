import React, { useState, useMemo } from 'react'

import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material'

import {
  Edit as EditIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  MusicNote as MusicIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Home as HomeIcon
} from '@mui/icons-material'

import { ProfileEditor, AvatarRenderer } from 'components'
import { ProfileEditData } from 'types'
import { useAuthentication } from 'hooks'

export const ProfilePage: React.FC = () => {
  const { user, handleProfileSave, profileLoaded } = useAuthentication()
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false)

  const handleEditProfile = () => {
    setIsProfileEditorOpen(true)
  }

  const handleCancelEditProfile = () => {
    setIsProfileEditorOpen(false)
  }

  const currentProfile: ProfileEditData = useMemo(
    () => ({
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
      avatar: user?.avatarUrl || null
    }),
    [user]
  )

  // Helper function to get display name based on middle name preference
  const getDisplayName = () => {
    if (currentProfile.middleNamePreferred && currentProfile.middleName) {
      return currentProfile.middleName
    }
    return currentProfile.firstName || currentProfile.userName
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant='h4' gutterBottom>
        Profile
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Overview Card */}
        <Grid sx={{ width: { xs: '100%', md: '33.33%' } }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Box
                sx={{ position: 'relative', display: 'inline-block', mb: 2 }}
              >
                <AvatarRenderer
                  avatar={user?.avatarUrl}
                  fallback={
                    currentProfile.userName?.charAt(0)?.toUpperCase() || 'U'
                  }
                  size={120}
                  loading={false}
                  sx={{
                    bgcolor: 'primary.main',
                    mx: 'auto'
                  }}
                />
              </Box>

              <Typography variant='h5' gutterBottom>
                {getDisplayName()}
              </Typography>

              <Typography variant='body2' color='text.secondary' gutterBottom>
                {currentProfile.email}
              </Typography>

              <Button
                variant='contained'
                startIcon={<EditIcon />}
                onClick={handleEditProfile}
                disabled={!profileLoaded}
                sx={{ mt: 2 }}
              >
                {!profileLoaded ? 'Loading Profile...' : 'Edit Profile'}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Profile Details */}
        <Grid sx={{ width: { xs: '100%', md: '66.67%' } }}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Personal Information
              </Typography>

              <Grid container spacing={2}>
                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Username
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.userName}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <EmailIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Email Address
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.email}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        First Name
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.firstName || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Middle Name
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.middleName || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PersonIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Last Name
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.lastName || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PhoneIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Phone
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.phone || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <MusicIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Avatar
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.avatar
                          ? 'Custom Avatar'
                          : 'Default Avatar'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant='h6' gutterBottom>
                Address Information
              </Typography>

              <Grid container spacing={2}>
                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <HomeIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Address
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.address || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        City
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.city || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        State/Province
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.state || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        ZIP/Postal Code
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.zip || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Box>
                      <Typography variant='body2' color='text.secondary'>
                        Country
                      </Typography>
                      <Typography variant='body1'>
                        {currentProfile.country || 'Not provided'}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant='h6' gutterBottom>
                Account Information
              </Typography>

              <Grid container spacing={2}>
                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      User Name
                    </Typography>
                    <Typography variant='body1'>
                      {user?.userName || 'Not set'}
                    </Typography>
                  </Box>
                </Grid>

                <Grid sx={{ width: { xs: '100%', sm: '50%' } }}>
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      Account Type
                    </Typography>
                    <Typography variant='body1'>FretStop User</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ProfileEditor
        key={`profile-editor-${user?.userName}-${JSON.stringify(
          user?.avatarUrl
        )}`}
        open={isProfileEditorOpen}
        onClose={handleCancelEditProfile}
        onSave={handleProfileSave}
        currentProfile={currentProfile}
      />
    </Box>
  )
}
