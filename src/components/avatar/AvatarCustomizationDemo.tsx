import React, { useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material'
import { ProfileEditor } from '../profile/ProfileEditor'
import { AvatarRenderer } from './AvatarRenderer'
import { UserManifest, UserUpdateManifest } from '@fretstop/types'

const AvatarCustomizationDemo: React.FC = () => {
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false)

  // NOTE: In the new architecture, avatars are Resources of type AVATAR
  // linked to users via the users_to_resources table. The UserManifest
  // includes avatarResourceId which references the avatar resource.
  // The frontend should fetch the actual avatar resource data when needed.
  const [demoProfile, setDemoProfile] = useState<UserManifest>({
    userName: 'musiclover',
    email: 'music@example.com',
    firstName: 'Alex',
    lastName: 'Johnson',
    avatarResourceId: null, // Reference to avatar resource instead of direct avatar data
    id: 1,
    awsId: '123',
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
        Enhanced Avatar Customization Demo
      </Typography>

      <Typography variant='body1' sx={{ mb: 4 }}>
        The Profile Editor now includes an enhanced Avatar Selector with three
        powerful options:
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid sx={{ width: { xs: '100%', md: '33.33%' } }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant='h6' gutterBottom color='primary'>
                🎵 Music Avatars
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                Choose from 12 pre-designed music and guitar-themed avatars
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <AvatarRenderer
                  avatar={JSON.stringify({
                    id: 'guitar-1',
                    seed: 'guitar-master',
                    style: 'avataaars',
                    options: {
                      backgroundColor: ['b6e3f4'],
                      mouth: ['smile'],
                      eyes: ['happy'],
                      hair: ['long'],
                      hairColor: ['auburn']
                    }
                  })}
                  fallback='G'
                  size={60}
                />
              </Box>
              <Typography variant='caption' color='text.secondary'>
                Guitar Master, Rock Star, Jazz Musician, and more!
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid sx={{ width: { xs: '100%', md: '33.33%' } }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant='h6' gutterBottom color='primary'>
                🎨 Customize
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                Create your own avatar with 10 different styles and extensive
                options
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <AvatarRenderer
                  avatar={JSON.stringify({
                    id: 'custom',
                    seed: 'custom-avatar',
                    style: 'avataaars',
                    options: {
                      backgroundColor: ['ffd5dc'],
                      mouth: ['laughing'],
                      eyes: ['wink'],
                      hair: ['short'],
                      hairColor: ['blonde']
                    }
                  })}
                  fallback='C'
                  size={60}
                />
              </Box>
              <Typography variant='caption' color='text.secondary'>
                Hover preview, background colors, hair, eyes, mouth, and more!
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid sx={{ width: { xs: '100%', md: '33.33%' } }}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              <Typography variant='h6' gutterBottom color='primary'>
                📤 Upload Custom
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                Upload your own image (JPG, PNG, GIF up to 5MB)
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <AvatarRenderer
                  avatar={null}
                  fallback='U'
                  size={60}
                  sx={{ bgcolor: 'primary.main' }}
                />
              </Box>
              <Typography variant='caption' color='text.secondary'>
                Perfect for personal photos or custom artwork
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      <Typography variant='h5' gutterBottom>
        Available Avatar Styles
      </Typography>

      <Typography variant='body1' sx={{ mb: 3 }}>
        The Customize tab now includes all 10 available avatar styles with hover
        preview functionality:
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          {
            style: 'avataaars',
            name: 'Avataaars',
            desc: 'Human-like characters with facial features'
          },
          {
            style: 'personas',
            name: 'Personas',
            desc: 'Simple, colorful human avatars'
          },
          {
            style: 'bottts',
            name: 'Bottts',
            desc: 'Robot characters with accessories'
          },
          {
            style: 'micah',
            name: 'Micah',
            desc: 'Minimalist geometric characters'
          },
          {
            style: 'lorelei',
            name: 'Lorelei',
            desc: 'Fantasy-style characters with hair options'
          },
          { style: 'thumbs', name: 'Thumbs', desc: 'Thumb-like characters' },
          {
            style: 'identicon',
            name: 'Identicon',
            desc: 'Geometric patterns based on seed'
          },
          {
            style: 'initials',
            name: 'Initials',
            desc: 'Simple initials-based avatars'
          },
          { style: 'miniavs', name: 'Miniavs', desc: 'Tiny, cute characters' },
          {
            style: 'shapes',
            name: 'Shapes',
            desc: 'Geometric shape-based avatars'
          }
        ].map(avatarStyle => (
          <Grid
            key={avatarStyle.style}
            sx={{ width: { xs: '50%', sm: '33%', md: '20%' } }}
          >
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <AvatarRenderer
                avatar={JSON.stringify({
                  id: `demo-${avatarStyle.style}`,
                  seed: 'demo-seed',
                  style: avatarStyle.style,
                  options: { backgroundColor: ['b6e3f4'] }
                })}
                fallback={avatarStyle.name.charAt(0)}
                size={50}
                sx={{ mb: 1, mx: 'auto' }}
              />
              <Typography variant='subtitle2' gutterBottom>
                {avatarStyle.name}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {avatarStyle.desc}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Avatar Acquisition Pattern */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Avatar Acquisition Pattern
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
          In a real application, avatar acquisition follows this pattern:
        </Typography>
        <Box sx={{ pl: 2 }}>
          <Typography variant='body2' component='div' sx={{ mb: 1 }}>
            <strong>1. User Profile Load:</strong> API returns UserManifest with
            avatarResourceId
          </Typography>
          <Typography variant='body2' component='div' sx={{ mb: 1 }}>
            <strong>2. Avatar Resource Fetch:</strong> Use avatarResourceId to
            fetch avatar resource
          </Typography>
          <Typography variant='body2' component='div' sx={{ mb: 1 }}>
            <strong>3. Avatar Config Extract:</strong> Extract config from
            avatar resource
          </Typography>
          <Typography variant='body2' component='div' sx={{ mb: 1 }}>
            <strong>4. AvatarRenderer Usage:</strong> Pass config to
            AvatarRenderer component
          </Typography>
        </Box>
        <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography
            variant='caption'
            component='pre'
            sx={{ fontFamily: 'monospace' }}
          >
            {`// Example implementation with hooks:
const useUserAvatar = (user: UserManifest) => {
  const [avatarConfig, setAvatarConfig] = useState(null)
  
  useEffect(() => {
    if (user.avatarResourceId) {
      fetchAvatarResource(user.avatarResourceId)
        .then(resource => setAvatarConfig(resource?.config))
    }
  }, [user.avatarResourceId])
  
  return avatarConfig
}

// Usage in component:
const avatarConfig = useUserAvatar(user)
<AvatarRenderer avatar={avatarConfig} fallback={user.userName[0]} />`}
          </Typography>
        </Box>
      </Paper>

      <Typography variant='h5' gutterBottom>
        Try It Out
      </Typography>

      <Typography variant='body1' sx={{ mb: 3 }}>
        Click the button below to open the Profile Editor and test the enhanced
        avatar customization features:
      </Typography>

      <Box display='flex' alignItems='center' gap={3} sx={{ mb: 3 }}>
        <AvatarRenderer
          avatar={null} // In real app, this would be fetched using demoProfile.avatarResourceId
          fallback={demoProfile.userName?.charAt(0)?.toUpperCase() || 'U'}
          size={80}
          sx={{ bgcolor: 'primary.main' }}
        />
        <Box>
          <Typography variant='h6'>
            {demoProfile.firstName} {demoProfile.lastName}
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
        size='large'
        onClick={() => setIsProfileEditorOpen(true)}
        sx={{ mb: 3 }}
      >
        Open Profile Editor
      </Button>

      <Paper sx={{ p: 3, bgcolor: 'grey.50' }}>
        <Typography variant='h6' gutterBottom>
          Enhanced Features Added:
        </Typography>
        <Box component='ul' sx={{ pl: 2 }}>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>All 10 Avatar Styles:</strong> Avataaars, Personas, Bottts,
            Micah, Lorelei, Thumbs, Identicon, Initials, Miniavs, and Shapes
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Hover Preview:</strong> See avatar styles instantly as you
            hover over them in the dropdown
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Enhanced Customization:</strong> Background colors, hair
            styles, eye expressions, mouth shapes, and more for applicable
            styles
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Real-time Preview:</strong> See your customizations
            instantly as you make changes
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Music-themed Seeds:</strong> Pre-configured seeds for music
            lovers, guitar players, rock stars, etc.
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Consistent Size:</strong> All avatars maintain the same size
            for consistency across the app
          </Typography>
          <Typography component='li' variant='body2' sx={{ mb: 1 }}>
            <strong>Visual Style Selection:</strong> Each style option shows a
            small preview avatar with description
          </Typography>
        </Box>
      </Paper>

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

export default AvatarCustomizationDemo
