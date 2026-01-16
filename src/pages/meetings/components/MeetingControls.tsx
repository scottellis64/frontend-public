import React from 'react'
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  TextField,
  CircularProgress
} from '@mui/material'
import { VideoCall as VideoCallIcon } from '@mui/icons-material'

interface MeetingControlsProps {
  loading: boolean
  meetingId: string
  setMeetingId: (id: string) => void
  createMeeting: () => Promise<void>
  handleJoinMeeting: () => Promise<void>
  meetingInfo: any
}

export const MeetingControls: React.FC<MeetingControlsProps> = ({
  loading,
  meetingId,
  setMeetingId,
  createMeeting,
  handleJoinMeeting,
  meetingInfo
}) => {
  const handleCreateClick = async () => {
    try {
      await createMeeting()
    } catch {
      // The error is already set and displayed by the parent component.
      // We just need to catch the promise rejection to prevent an "uncaught" error.
      console.info('Handled promise rejection from createMeeting.')
    }
  }

  const handleJoinClick = async () => {
    try {
      await handleJoinMeeting()
    } catch {
      // The error is already set and displayed by the parent component.
      // We just need to catch the promise rejection to prevent an "uncaught" error.
      console.info('Handled promise rejection from handleJoinMeeting.')
    }
  }

  return (
    <Card>
      <CardContent>
        <Typography variant='h6' gutterBottom>
          Meeting Controls
        </Typography>

        <Box sx={{ mb: 2 }}>
          <Button
            variant='contained'
            startIcon={<VideoCallIcon />}
            onClick={handleCreateClick}
            disabled={loading}
            fullWidth
            sx={{ mb: 2 }}
          >
            {loading ? <CircularProgress size={20} /> : 'Create New Meeting'}
          </Button>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              label='Meeting ID'
              value={meetingId}
              onChange={e => setMeetingId(e.target.value)}
              placeholder='Enter meeting ID to join'
              disabled={loading}
            />
            <Button
              variant='outlined'
              onClick={handleJoinClick}
              disabled={loading || !meetingId.trim()}
            >
              Join
            </Button>
          </Box>
        </Box>

        {meetingInfo && (
          <Box sx={{ mt: 2 }}>
            <Typography variant='subtitle2' color='textSecondary'>
              Meeting ID: {meetingInfo.Meeting.MeetingId}
            </Typography>
            <Typography variant='subtitle2' color='textSecondary'>
              External Meeting ID: {meetingInfo.Meeting.ExternalMeetingId}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
