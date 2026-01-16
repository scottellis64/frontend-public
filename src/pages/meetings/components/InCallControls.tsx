import React from 'react'
import { Box, Button, IconButton, Tooltip } from '@mui/material'
import {
  CallEnd as CallEndIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  ScreenShare as ScreenShareIcon,
  StopScreenShare as StopScreenShareIcon
} from '@mui/icons-material'

interface InCallControlsProps {
  meetingSession: any
  loading: boolean
  startMeeting: () => void
  toggleAudio: () => void
  toggleVideo: () => void
  toggleScreenShare: () => void
  leaveMeeting: () => void
}

export const InCallControls: React.FC<InCallControlsProps> = ({
  meetingSession,
  loading,
  startMeeting,
  toggleAudio,
  toggleVideo,
  toggleScreenShare,
  leaveMeeting
}) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
      {!meetingSession.isConnected ? (
        <Button
          variant='contained'
          color='primary'
          onClick={startMeeting}
          disabled={loading}
        >
          Start Meeting
        </Button>
      ) : (
        <>
          <Tooltip title={meetingSession.isAudioMuted ? 'Unmute' : 'Mute'}>
            <IconButton
              onClick={toggleAudio}
              color={meetingSession.isAudioMuted ? 'error' : 'primary'}
            >
              {meetingSession.isAudioMuted ? <MicOffIcon /> : <MicIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip
            title={
              meetingSession.isVideoMuted ? 'Turn on video' : 'Turn off video'
            }
          >
            <IconButton
              onClick={toggleVideo}
              color={meetingSession.isVideoMuted ? 'error' : 'primary'}
            >
              {meetingSession.isVideoMuted ? (
                <VideocamOffIcon />
              ) : (
                <VideocamIcon />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip
            title={
              meetingSession.isScreenSharing ? 'Stop sharing' : 'Share screen'
            }
          >
            <IconButton
              onClick={toggleScreenShare}
              color={meetingSession.isScreenSharing ? 'error' : 'primary'}
            >
              {meetingSession.isScreenSharing ? (
                <StopScreenShareIcon />
              ) : (
                <ScreenShareIcon />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip title='Leave meeting'>
            <IconButton onClick={leaveMeeting} color='error'>
              <CallEndIcon />
            </IconButton>
          </Tooltip>
        </>
      )}
    </Box>
  )
}
