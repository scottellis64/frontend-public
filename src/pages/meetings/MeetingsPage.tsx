import React, { useCallback } from 'react'
import { Box, Typography, Grid, Alert } from '@mui/material'
import { useMeetings } from 'hooks'
import {
  MeetingControls,
  VideoDisplay,
  InCallControls,
  MeetingInstructions,
  MeetingStatus
} from './components'

export const MeetingsPage: React.FC = () => {
  const {
    meetingId,
    meetingInfo,
    meetingSession,
    loading,
    error,
    createMeeting,
    joinMeeting,
    startMeeting,
    leaveMeeting,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    setMeetingId,
    clearError,
    videoElementRef,
    audioElementRef,
    bindRemoteVideo
  } = useMeetings()

  const handleJoinMeeting = useCallback(async () => {
    if (meetingId.trim()) {
      await joinMeeting(meetingId.trim())
    }
  }, [meetingId, joinMeeting])

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' gutterBottom>
        Video Meetings
      </Typography>

      {error && (
        <Alert severity='error' sx={{ mb: 2 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Meeting Controls */}
        <Grid item xs={12} md={6}>
          <MeetingControls
            loading={loading}
            meetingId={meetingId}
            setMeetingId={setMeetingId}
            createMeeting={createMeeting}
            handleJoinMeeting={handleJoinMeeting}
            meetingInfo={meetingInfo}
          />
        </Grid>

        {/* Video Call Interface */}
        <Grid item xs={12} md={6}>
          <VideoDisplay
            videoElementRef={videoElementRef}
            meetingSession={meetingSession}
            meetingInfo={meetingInfo}
            bindRemoteVideo={bindRemoteVideo}
          />

          <audio ref={audioElementRef} />

          {/* Status Information */}
          <MeetingStatus meetingSession={meetingSession} />

          {/* Meeting Controls */}
          {meetingInfo && (
            <InCallControls
              meetingSession={meetingSession}
              loading={loading}
              startMeeting={startMeeting}
              toggleAudio={toggleAudio}
              toggleVideo={toggleVideo}
              toggleScreenShare={toggleScreenShare}
              leaveMeeting={leaveMeeting}
            />
          )}
        </Grid>
      </Grid>

      {/* Instructions */}
      <MeetingInstructions />
    </Box>
  )
}
