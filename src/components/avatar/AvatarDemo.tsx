import React from 'react'
import { Box, Typography, Paper } from '@mui/material'
import {
  Avatar,
  AvataaarsAvatar,
  BotttsAvatar,
  IdenticonAvatar,
  InitialsAvatar,
  LoreleiAvatar,
  MicahAvatar,
  PersonasAvatar
} from './Avatar'

const AvatarDemo: React.FC = () => {
  const demoSeeds = [
    'john',
    'jane',
    'alex',
    'sam',
    'morgan',
    'taylor',
    'casey',
    'jordan'
  ]

  const avatarStyles = [
    { name: 'Avataaars', style: 'avataaars' as const },
    { name: 'Bottts', style: 'bottts' as const },
    { name: 'Identicon', style: 'identicon' as const },
    { name: 'Initials', style: 'initials' as const },
    { name: 'Lorelei', style: 'lorelei' as const },
    { name: 'Micah', style: 'micah' as const },
    { name: 'Personas', style: 'personas' as const },
    { name: 'Shapes', style: 'shapes' as const },
    { name: 'Thumbs', style: 'thumbs' as const }
  ]

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' gutterBottom>
        Avatar Library Demo
      </Typography>

      <Typography variant='body1' sx={{ mb: 4 }}>
        This demo shows all available avatar styles from the Dicebear library.
        Each avatar is generated consistently based on the seed value, so the
        same seed will always produce the same avatar.
      </Typography>

      {avatarStyles.map(({ name, style }) => (
        <Paper key={style} sx={{ p: 3, mb: 3 }}>
          <Typography variant='h6' gutterBottom>
            {name} Style
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {demoSeeds.map(seed => (
              <Box key={seed} sx={{ textAlign: 'center' }}>
                <Avatar
                  seed={seed}
                  avatarStyle={style}
                  size={60}
                  sx={{ mb: 1 }}
                />
                <Typography variant='caption' display='block'>
                  {seed}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      ))}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant='h6' gutterBottom>
          Different Sizes
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Avatar seed='demo' avatarStyle='avataaars' size={32} />
          <Avatar seed='demo' avatarStyle='avataaars' size={48} />
          <Avatar seed='demo' avatarStyle='avataaars' size={64} />
          <Avatar seed='demo' avatarStyle='avataaars' size={80} />
          <Avatar seed='demo' avatarStyle='avataaars' size={96} />
        </Box>
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant='h6' gutterBottom>
          Convenience Components
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <AvataaarsAvatar seed='user1' size={48} />
          <BotttsAvatar seed='user2' size={48} />
          <IdenticonAvatar seed='user3' size={48} />
          <InitialsAvatar seed='user4' size={48} />
          <LoreleiAvatar seed='user5' size={48} />
          <MicahAvatar seed='user6' size={48} />
          <PersonasAvatar seed='user7' size={48} />
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant='h6' gutterBottom>
          Custom Options Example
        </Typography>
        <Typography variant='body2' sx={{ mb: 2 }}>
          You can pass custom options to customize the avatar appearance:
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Avatar
            seed='custom'
            avatarStyle='avataaars'
            size={48}
            options={{
              backgroundColor: ['b6e3f4', 'c0aede', 'ffdfbf'],
              mouth: ['smile', 'laughing'],
              eyes: ['happy', 'wink']
            }}
          />
          <Typography variant='body2'>
            Customized with specific colors, mouth, and eye options
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}

export default AvatarDemo
