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
import {
  Check as CheckIcon,
  Close as CloseIcon,
  Person as PersonIcon
} from '@mui/icons-material'

interface Friend {
  id: number
  user_name: string
  email: string
  first_name: string | null
  last_name: string | null
  status: string
  request_sent_at: string
}

interface IncomingRequestsListProps {
  requests: Friend[]
  onAcceptRequest: (friendId: number) => void
  onRejectRequest: (friendId: number) => void
}

export const IncomingRequestsList: React.FC<IncomingRequestsListProps> =
  React.memo(({ requests, onAcceptRequest, onRejectRequest }) => {
    if (requests.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <PersonIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography color='text.secondary'>
            No incoming friend requests.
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
                  label='New'
                  size='small'
                  color='info'
                  variant='outlined'
                />
                <IconButton
                  edge='end'
                  aria-label='accept request'
                  onClick={() => onAcceptRequest(request.id)}
                  color='success'
                >
                  <CheckIcon />
                </IconButton>
                <IconButton
                  edge='end'
                  aria-label='reject request'
                  onClick={() => onRejectRequest(request.id)}
                  color='error'
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    )
  })
