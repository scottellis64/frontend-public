import React from 'react'
import {
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Box,
  Typography
} from '@mui/material'
import { Delete as DeleteIcon, Person as PersonIcon } from '@mui/icons-material'

interface Friend {
  id: number
  user_name: string
  email: string
  first_name: string | null
  last_name: string | null
  status: string
  request_sent_at: string
}

interface FriendsListProps {
  friends: Friend[]
  onDeleteFriend: (friendId: number) => void
}

export const FriendsList: React.FC<FriendsListProps> = React.memo(
  ({ friends, onDeleteFriend }) => {
    if (friends.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography color='text.secondary'>
            No friends yet. Use the "Add Friend" button to find people!
          </Typography>
        </Box>
      )
    }

    return (
      <List>
        {friends.map(friend => (
          <ListItem key={friend.id} divider>
            <ListItemText
              primary={
                `${friend.first_name || ''} ${friend.last_name || ''}`.trim() ||
                friend.user_name
              }
              secondary={`@${friend.user_name} • ${friend.email}`}
            />
            <ListItemSecondaryAction>
              <IconButton
                edge='end'
                aria-label='delete friend'
                onClick={() => onDeleteFriend(friend.id)}
                color='error'
              >
                <DeleteIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    )
  }
)
