import React from 'react'
import {
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Box,
  Typography,
  Chip
} from '@mui/material'
import { Cancel as CancelIcon, Person as PersonIcon } from '@mui/icons-material'

interface Friend {
  id: number
  user_name: string
  email: string
  first_name: string | null
  last_name: string | null
  status: string
  request_sent_at: string
}

interface SentRequestsListProps {
  requests: Friend[]
  onCancelRequest: (friendId: number) => void
}

export const SentRequestsList: React.FC<SentRequestsListProps> = React.memo(
  ({ requests, onCancelRequest }) => {
    if (requests.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography color='text.secondary'>
            No sent requests. Search for users to send friend requests!
          </Typography>
        </Box>
      )
    }

    return (
      <List>
        {requests.map(request => (
          <ListItem key={request.id} divider>
            <ListItemText
              primary={
                `${request.first_name || ''} ${request.last_name || ''}`.trim() ||
                request.user_name
              }
              secondary={`@${request.user_name} • ${request.email}`}
            />
            <ListItemSecondaryAction>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label='Pending'
                  size='small'
                  color='warning'
                  variant='outlined'
                />
                <IconButton
                  edge='end'
                  aria-label='cancel request'
                  onClick={() => onCancelRequest(request.id)}
                  color='error'
                >
                  <CancelIcon />
                </IconButton>
              </Box>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    )
  }
)
