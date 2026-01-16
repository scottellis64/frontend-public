import React from 'react'
import { Box, Typography, Card, CardContent } from '@mui/material'
import { RemoteVideoTile } from '../RemoteVideoTile'

interface VideoDisplayProps {
  videoElementRef: React.RefObject<HTMLVideoElement>
  meetingSession: any
  meetingInfo: any
  bindRemoteVideo: (tileId: number, videoElement: HTMLVideoElement) => void
}

export const VideoDisplay: React.FC<VideoDisplayProps> = ({
  videoElementRef,
  meetingSession,
  meetingInfo,
  bindRemoteVideo
}) => {
  return (
    <Card>
      <CardContent>
        <Typography variant='h6' gutterBottom>
          Video Call
        </Typography>

        {/* Video Display Area */}
        <Box sx={{ mb: 2 }}>
          {/* Local Video */}
          <Box sx={{ position: 'relative', mb: 2 }}>
            <Typography variant='subtitle2' gutterBottom>
              Your Video
            </Typography>
            <video
              ref={videoElementRef}
              style={{
                width: '100%',
                height: '200px',
                backgroundColor: '#000',
                borderRadius: '8px'
              }}
              autoPlay
              muted
            />
            {!meetingSession.isConnected && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'white',
                  textAlign: 'center'
                }}
              >
                <Typography variant='body2'>
                  {meetingInfo
                    ? 'Click "Start Meeting" to begin'
                    : 'Create or join a meeting to start'}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Remote Video Tiles */}
          <Box>
            <Typography variant='subtitle2' gutterBottom>
              Other Participants ({meetingSession.remoteVideoTiles?.size || 0})
            </Typography>
            {meetingSession.remoteVideoTiles &&
            meetingSession.remoteVideoTiles.size > 0 ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {Array.from(meetingSession.remoteVideoTiles.values()).map(
                  (tile: any) => (
                    <RemoteVideoTile
                      key={tile.tileId}
                      tile={tile}
                      bindRemoteVideo={bindRemoteVideo}
                    />
                  )
                )}
              </Box>
            ) : (
              <Box
                sx={{
                  width: '100%',
                  height: '100px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px dashed #ccc'
                }}
              >
                <Typography variant='body2' color='textSecondary'>
                  No other participants yet
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
