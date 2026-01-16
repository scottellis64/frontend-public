import React from 'react'
import { Box, Typography } from '@mui/material'

interface MeetingStatusProps {
  meetingSession: any
}

export const MeetingStatus: React.FC<MeetingStatusProps> = ({
  meetingSession
}) => {
  if (!meetingSession.isConnected) {
    return null
  }

  return (
    <Box
      sx={{
        mb: 2,
        p: 1,
        borderRadius: 1
      }}
    >
      <Typography variant='body2' color='textSecondary'>
        Status: Connected | Video:{' '}
        {meetingSession.isVideoMuted ? 'Disabled' : 'Enabled'} | Audio:{' '}
        {meetingSession.isAudioMuted ? 'Muted' : 'Unmuted'} | Participants:{' '}
        {meetingSession.remoteVideoTiles?.size || 0} + 1 (you)
      </Typography>
    </Box>
  )
}
