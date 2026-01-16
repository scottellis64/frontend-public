import React from 'react'
import { Box, Typography } from '@mui/material'

interface RemoteVideoTileProps {
  tile: any
  bindRemoteVideo: (tileId: number, videoElement: HTMLVideoElement) => void
}

export const RemoteVideoTile: React.FC<RemoteVideoTileProps> = ({
  tile,
  bindRemoteVideo
}) => {
  const videoRef = React.useRef<HTMLVideoElement>(null)

  React.useEffect(() => {
    if (videoRef.current) {
      console.log('Binding remote video tile:', tile.tileId)
      bindRemoteVideo(tile.tileId, videoRef.current)
    }
  }, [tile.tileId, bindRemoteVideo])

  return (
    <Box
      sx={{
        width: '200px',
        height: '150px',
        backgroundColor: '#000',
        borderRadius: '8px',
        position: 'relative'
      }}
    >
      <video
        ref={videoRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '8px'
        }}
        autoPlay
      />
      <Typography
        variant='caption'
        sx={{
          position: 'absolute',
          bottom: '8px',
          left: '8px',
          color: 'white',
          backgroundColor: 'rgba(0,0,0,0.5)',
          padding: '2px 6px',
          borderRadius: '4px'
        }}
      >
        Participant {tile.tileId}
      </Typography>
    </Box>
  )
}
