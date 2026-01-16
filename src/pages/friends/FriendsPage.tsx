import React, { useState, useEffect, useCallback } from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Alert
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { useAuthentication } from '../../hooks/useAuthentication'
import { API } from 'aws-amplify'
import { FriendSearchDialog } from './FriendSearchDialog'
import { FriendsList } from './FriendsList'
import { SentRequestsList } from './SentRequestsList'
import { IncomingRequestsList } from './IncomingRequestsList'

interface Friend {
  id: number
  user_name: string
  email: string
  first_name: string | null
  last_name: string | null
  status: string
  request_sent_at: string
}

export const FriendsPage: React.FC = () => {
  const { user } = useAuthentication()
  const [friends, setFriends] = useState<Friend[]>([])
  const [sentRequests, setSentRequests] = useState<Friend[]>([])
  const [incomingRequests, setIncomingRequests] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchDialogOpen, setSearchDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadFriendsData()
    }
  }, [user])

  // Memoized function to load all friends data in parallel
  const loadFriendsData = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)

      // Load all data in parallel for better performance
      const [friendsData, sentData, incomingData] = await Promise.all([
        API.get('fretstop', '/api/friends/accepted', {}),
        API.get('fretstop', '/api/friends/sent', {}),
        API.get('fretstop', '/api/friends/incoming', {})
      ])

      setFriends(friendsData.friends || [])
      setSentRequests(sentData.friends || [])
      setIncomingRequests(incomingData.friends || [])
    } catch (err) {
      setError('Failed to load friends data')
      console.error('Error loading friends:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  // Memoized function to send friend request
  const handleSendFriendRequest = useCallback(
    async (targetUserId: number) => {
      if (!user) return

      try {
        await API.post('fretstop', '/api/friends/request', {
          body: { targetUserId }
        })

        // Reload data to show the new request
        await loadFriendsData()
        setSearchDialogOpen(false)
      } catch (err) {
        setError('Failed to send friend request')
        console.error('Error sending friend request:', err)
      }
    },
    [user, loadFriendsData]
  )

  // Memoized function to accept friend request
  const handleAcceptRequest = useCallback(
    async (friendId: number) => {
      if (!user) return

      try {
        await API.post('fretstop', '/api/friends/accept', {
          body: { friendId }
        })

        await loadFriendsData()
      } catch (err) {
        setError('Failed to accept friend request')
        console.error('Error accepting friend request:', err)
      }
    },
    [user, loadFriendsData]
  )

  // Memoized function to reject friend request
  const handleRejectRequest = useCallback(
    async (friendId: number) => {
      if (!user) return

      try {
        await API.post('fretstop', '/api/friends/reject', {
          body: { friendId }
        })

        await loadFriendsData()
      } catch (err) {
        setError('Failed to reject friend request')
        console.error('Error rejecting friend request:', err)
      }
    },
    [user, loadFriendsData]
  )

  // Memoized function to delete an accepted friend
  const handleDeleteFriend = useCallback(
    async (friendId: number) => {
      if (!user) return

      try {
        await API.del('fretstop', '/api/friends/request', {
          body: { targetUserId: friendId }
        })

        await loadFriendsData()
      } catch (err) {
        setError('Failed to delete friend')
        console.error('Error deleting friend:', err)
      }
    },
    [user, loadFriendsData]
  )

  // Memoized function to cancel a sent friend request
  const handleCancelRequest = useCallback(
    async (friendId: number) => {
      if (!user) return

      try {
        await API.del('fretstop', '/api/friends/request', {
          body: { targetUserId: friendId }
        })

        await loadFriendsData()
      } catch (err) {
        setError('Failed to cancel friend request')
        console.error('Error canceling friend request:', err)
      }
    },
    [user, loadFriendsData]
  )

  // Memoized function to close search dialog
  const handleCloseSearchDialog = useCallback(() => {
    setSearchDialogOpen(false)
  }, [])

  // Memoized function to open search dialog
  const handleOpenSearchDialog = useCallback(() => {
    setSearchDialogOpen(true)
  }, [])

  // Memoized function to clear error
  const handleClearError = useCallback(() => {
    setError(null)
  }, [])

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant='h4' gutterBottom>
          Loading friends...
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Typography variant='h4' component='h1'>
          Friends
        </Typography>
        <Button
          variant='contained'
          startIcon={<AddIcon />}
          onClick={handleOpenSearchDialog}
        >
          Add Friend
        </Button>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 2 }} onClose={handleClearError}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Existing Friends */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Friends ({friends.length})
              </Typography>
              <FriendsList
                friends={friends}
                onDeleteFriend={handleDeleteFriend}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Incoming Friend Requests */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Friend Requests ({incomingRequests.length})
              </Typography>
              <IncomingRequestsList
                requests={incomingRequests}
                onAcceptRequest={handleAcceptRequest}
                onRejectRequest={handleRejectRequest}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Sent Friend Requests */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Sent Requests ({sentRequests.length})
              </Typography>
              <SentRequestsList
                requests={sentRequests}
                onCancelRequest={handleCancelRequest}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <FriendSearchDialog
        open={searchDialogOpen}
        onClose={handleCloseSearchDialog}
        onSendRequest={handleSendFriendRequest}
      />
    </Box>
  )
}
