import React from 'react'
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Chip
} from '@mui/material'
import {
  Avatar,
  AvataaarsAvatar,
  IdenticonAvatar,
  InitialsAvatar
} from './Avatar'

// Example user data
const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { id: 3, name: 'Alex Johnson', email: 'alex@example.com', role: 'Moderator' },
  { id: 4, name: 'Sam Wilson', email: 'sam@example.com', role: 'User' }
]

// Example comments
const comments = [
  { id: 1, author: 'john', text: 'Great tutorial!', timestamp: '2 hours ago' },
  {
    id: 2,
    author: 'jane',
    text: 'This helped me a lot.',
    timestamp: '1 hour ago'
  },
  {
    id: 3,
    author: 'alex',
    text: 'Thanks for sharing!',
    timestamp: '30 minutes ago'
  }
]

const AvatarUsage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' gutterBottom>
        Avatar Usage Examples
      </Typography>

      {/* User Profile Example */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          User Profile
        </Typography>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            border: 1,
            borderColor: 'divider',
            borderRadius: 1
          }}
        >
          <AvataaarsAvatar seed='john' size={80} />
          <Box>
            <Typography variant='h6'>John Doe</Typography>
            <Typography variant='body2' color='text.secondary'>
              john@example.com
            </Typography>
            <Chip label='Admin' size='small' color='primary' sx={{ mt: 1 }} />
          </Box>
        </Box>
      </Box>

      {/* User List Example */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          User List
        </Typography>
        <List>
          {users.map(user => (
            <ListItem key={user.id}>
              <ListItemAvatar>
                <Avatar seed={user.email} avatarStyle='personas' size={40} />
              </ListItemAvatar>
              <ListItemText primary={user.name} secondary={user.email} />
              <Chip label={user.role} size='small' />
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Comments Example */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Comments with Avatars
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {comments.map(comment => (
            <Box
              key={comment.id}
              sx={{
                display: 'flex',
                gap: 2,
                p: 2,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1
              }}
            >
              <IdenticonAvatar seed={comment.author} size={40} />
              <Box sx={{ flex: 1 }}>
                <Typography variant='subtitle2' sx={{ mb: 0.5 }}>
                  {comment.author}
                </Typography>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  {comment.text}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {comment.timestamp}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Team Display Example */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Team Members
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          {users.map((user, index) => (
            <Box
              key={user.id}
              sx={{
                position: 'relative',
                marginLeft: index > 0 ? -1 : 0,
                zIndex: users.length - index
              }}
            >
              <InitialsAvatar
                seed={user.name}
                size={40}
                sx={{
                  border: 2,
                  borderColor: 'background.paper'
                }}
              />
            </Box>
          ))}
          <Typography variant='body2' sx={{ ml: 2 }}>
            {users.length} team members
          </Typography>
        </Box>
      </Box>

      {/* Mixed Avatar Types */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Mixed Avatar Styles
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Box sx={{ textAlign: 'center' }}>
            <AvataaarsAvatar seed='user1' size={48} />
            <Typography variant='caption' display='block'>
              Avataaars
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <IdenticonAvatar seed='user2' size={48} />
            <Typography variant='caption' display='block'>
              Identicon
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <InitialsAvatar seed='user3' size={48} />
            <Typography variant='caption' display='block'>
              Initials
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Avatar seed='user4' avatarStyle='bottts' size={48} />
            <Typography variant='caption' display='block'>
              Bottts
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Fallback Example */}
      <Box>
        <Typography variant='h6' gutterBottom>
          Fallback Behavior
        </Typography>
        <Typography variant='body2' sx={{ mb: 2 }}>
          When avatar generation fails, it falls back to initials:
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Avatar seed='' avatarStyle='avataaars' size={48} fallback='?' />
          <Typography variant='body2'>
            Empty seed with custom fallback
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export default AvatarUsage
