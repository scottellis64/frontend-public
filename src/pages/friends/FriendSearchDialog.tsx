import React, { useState, useCallback, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Box,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material'
import {
  Search as SearchIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material'
import { API } from 'aws-amplify'

interface User {
  id: number
  user_name: string
  email: string
  first_name: string | null
  last_name: string | null
}

type SearchStatus = 'initial' | 'searching' | 'no-results' | 'results'

interface FriendSearchDialogProps {
  open: boolean
  onClose: () => void
  onSendRequest: (userId: number) => void
}

export const FriendSearchDialog: React.FC<FriendSearchDialogProps> = React.memo(
  ({ open, onClose, onSendRequest }) => {
    const [searchText, setSearchText] = useState('')
    const [users, setUsers] = useState<User[]>([])
    const [searchStatus, setSearchStatus] = useState<SearchStatus>('initial')
    const [error, setError] = useState<string | null>(null)
    const abortControllerRef = useRef<AbortController | null>(null)

    // Debounced search effect
    useEffect(() => {
      // Cancel any previous ongoing search
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      const trimmedSearchText = searchText.trim()

      if (!trimmedSearchText) {
        setUsers([])
        setSearchStatus('initial')
        return
      }

      const searchTimeout = setTimeout(async () => {
        setSearchStatus('searching')
        setError(null)

        const controller = new AbortController()
        abortControllerRef.current = controller

        try {
          const response = await API.post('fretstop', '/api/friends/search', {
            body: { searchText: trimmedSearchText }
            // Note: aws-amplify's API may not directly support AbortSignal.
            // You might need a custom implementation for cancellation.
            // signal: controller.signal,
          })

          if (controller.signal.aborted) return

          const foundUsers = response.users || []
          setUsers(foundUsers)
          setSearchStatus(foundUsers.length > 0 ? 'results' : 'no-results')
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            setError('Failed to search users')
            setSearchStatus('initial')
            console.error('Error searching users:', err)
          }
        }
      }, 500) // 500ms debounce delay

      return () => {
        clearTimeout(searchTimeout)
        if (abortControllerRef.current) {
          abortControllerRef.current.abort()
        }
      }
    }, [searchText])

    // Memoized function to handle sending friend request
    const handleSendRequest = useCallback(
      (userId: number) => {
        onSendRequest(userId)
      },
      [onSendRequest]
    )

    // Memoized function to handle dialog close
    const handleClose = useCallback(() => {
      setSearchText('')
      setUsers([])
      setError(null)
      setSearchStatus('initial')
      onClose()
    }, [onClose])

    // Memoized function to clear error
    const handleClearError = useCallback(() => {
      setError(null)
    }, [])

    // Memoized function to handle search text change
    const handleSearchTextChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(event.target.value)
      },
      []
    )

    const renderContent = () => {
      switch (searchStatus) {
        case 'searching':
          return (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CircularProgress />
              <Typography color='text.secondary' sx={{ mt: 2 }}>
                Searching...
              </Typography>
            </Box>
          )
        case 'no-results':
          return (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <SearchIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
              <Typography color='text.secondary' sx={{ mt: 1 }}>
                No users found matching "{searchText}"
              </Typography>
            </Box>
          )
        case 'results':
          return (
            <List>
              {users.map(user => (
                <ListItem key={user.id} divider>
                  <ListItemText
                    primary={
                      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
                      user.user_name
                    }
                    secondary={`@${user.user_name} • ${user.email}`}
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge='end'
                      aria-label='send friend request'
                      onClick={() => handleSendRequest(user.id)}
                      color='primary'
                    >
                      <PersonAddIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )
        case 'initial':
        default:
          return (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <SearchIcon sx={{ fontSize: 48, color: 'text.secondary' }} />
              <Typography color='text.secondary' sx={{ mt: 1 }}>
                Enter a username or email to find friends.
              </Typography>
            </Box>
          )
      }
    }

    return (
      <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
        <DialogTitle>Search for Friends</DialogTitle>
        <DialogContent>
          <Box sx={{ my: 2 }}>
            <TextField
              fullWidth
              label='Search by username or email'
              value={searchText}
              onChange={handleSearchTextChange}
              placeholder='Enter username or email...'
            />
          </Box>

          {error && (
            <Alert severity='error' sx={{ mb: 2 }} onClose={handleClearError}>
              {error}
            </Alert>
          )}

          {renderContent()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
        </DialogActions>
      </Dialog>
    )
  }
)
