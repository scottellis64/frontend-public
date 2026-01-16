import React, { useState } from 'react'
import { Box, Typography, Paper, Button, Divider } from '@mui/material'
import { ProfileEditor } from 'components'
import { AvatarRenderer } from './AvatarRenderer'
import { UserManifest, UserUpdateManifest } from '@fretstop/types'

const AvatarIntegrationDemo: React.FC = () => {
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false)

  // NOTE: In the new architecture, avatars are Resources of type AVATAR
  // linked to users via the users_to_resources table. The UserManifest
  // includes avatarResourceId which references the avatar resource.
  // The frontend should fetch the actual avatar resource data when needed.
  const [demoProfile, setDemoProfile] = useState<UserManifest>({
    userName: 'johndoe',
    email: 'john@example.com',
    avatarResourceId: null, // Reference to avatar resource instead of direct avatar data
    id: 1,
    awsId: '123',
    firstName: 'John',
    lastName: 'Doe',
    middleName: null,
    middleNamePreferred: false,
    phone: null,
    address: null,
    city: null,
    state: null,
    zip: null,
    country: null,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date()
  })

  const handleProfileSave = async (
    changedData: Partial<UserUpdateManifest>
  ) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setDemoProfile(prev => ({ ...prev, ...changedData }))
    console.log('Profile saved:', changedData)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' gutterBottom>
        Avatar Integration Demo
      </Typography>

      <Typography variant='body1' sx={{ mb: 4 }}>
        This demo shows how the rich avatar selector is integrated into the
        profile editor and signup flow.
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
          mb: 4
        }}
      >
        {/* Profile Editor Demo */}
        <Paper sx={{ p: 3, flex: 1 }}>
          <Typography variant='h6' gutterBottom>
            Profile Editor Integration
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            The profile editor now includes a rich avatar selector with
            music-themed options.
          </Typography>

          <Box display='flex' alignItems='center' gap={2} sx={{ mb: 2 }}>
            <AvatarRenderer
              avatar={null} // In real app, this would be fetched using demoProfile.avatarResourceId
              fallback={demoProfile.userName?.charAt(0)?.toUpperCase() || 'U'}
              size={60}
            />
            <Box>
              <Typography variant='subtitle1'>
                {demoProfile.userName}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {demoProfile.email}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                Avatar Resource ID: {demoProfile.avatarResourceId || 'None'}
              </Typography>
            </Box>
          </Box>

          <Button
            variant='contained'
            onClick={() => setIsProfileEditorOpen(true)}
            fullWidth
          >
            Edit Profile
          </Button>
        </Paper>

        {/* Signup Flow Demo */}
        <Paper sx={{ p: 3, flex: 1 }}>
          <Typography variant='h6' gutterBottom>
            Signup Flow Integration
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            New users can choose their avatar during the signup process.
          </Typography>

          <Box
            display='flex'
            flexDirection='column'
            alignItems='center'
            gap={2}
          >
            <AvatarRenderer
              avatar={null}
              fallback='N'
              size={80}
              sx={{ bgcolor: 'primary.main' }}
            />
            <Typography variant='body2' textAlign='center'>
              New users can select from music-themed avatars or upload their own
              image
            </Typography>
          </Box>
        </Paper>
      </Box>

      <Divider sx={{ my: 4 }} />

      {/* Architecture Explanation */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Avatar Architecture
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
          In the refactored architecture, avatars are handled as Resources:
        </Typography>
        <Box sx={{ pl: 2 }}>
          <Typography variant='body2' component='div'>
            • <strong>UserManifest</strong> includes{' '}
            <code>avatarResourceId</code> (reference to avatar resource)
          </Typography>
          <Typography variant='body2' component='div'>
            • <strong>Avatar Resource</strong> is a Resource of type{' '}
            <code>AVATAR</code> with config containing avatar data
          </Typography>
          <Typography variant='body2' component='div'>
            • <strong>Relationship</strong> managed via{' '}
            <code>users_to_resources</code> junction table
          </Typography>
          <Typography variant='body2' component='div'>
            • <strong>API Layer</strong> handles resource creation/updates and
            relationship management
          </Typography>
        </Box>
      </Paper>

      {/* Features Overview */}
      <Paper sx={{ p: 3 }}>
        <Typography variant='h6' gutterBottom>
          Avatar Features
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
              md: '1fr 1fr 1fr 1fr'
            },
            gap: 2
          }}
        >
          <Box textAlign='center'>
            <Typography variant='subtitle2' gutterBottom>
              Music-Themed
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              12 pre-designed music and guitar-themed avatars
            </Typography>
          </Box>
          <Box textAlign='center'>
            <Typography variant='subtitle2' gutterBottom>
              Custom Upload
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Upload your own image (JPG, PNG, GIF up to 5MB)
            </Typography>
          </Box>
          <Box textAlign='center'>
            <Typography variant='subtitle2' gutterBottom>
              Consistent
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Same seed always generates the same avatar
            </Typography>
          </Box>
          <Box textAlign='center'>
            <Typography variant='subtitle2' gutterBottom>
              Responsive
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Works seamlessly across all screen sizes
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Profile Editor Dialog */}
      <ProfileEditor
        open={isProfileEditorOpen}
        onClose={() => setIsProfileEditorOpen(false)}
        onSave={handleProfileSave}
        currentProfile={{
          userName: demoProfile.userName,
          email: demoProfile.email,
          firstName: demoProfile.firstName,
          middleName: demoProfile.middleName,
          lastName: demoProfile.lastName,
          middleNamePreferred: demoProfile.middleNamePreferred,
          phone: demoProfile.phone,
          address: demoProfile.address,
          city: demoProfile.city,
          state: demoProfile.state,
          zip: demoProfile.zip,
          country: demoProfile.country,
          avatarResourceId: demoProfile.avatarResourceId,
          avatar: null // Legacy field for backward compatibility
        }}
      />
    </Box>
  )
}

export default AvatarIntegrationDemo
