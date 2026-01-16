import React from 'react'
import { Box, Chip, Tooltip } from '@mui/material'
import {
  Wifi as ConnectedIcon,
  WifiOff as DisconnectedIcon,
  Sync as ConnectingIcon
} from '@mui/icons-material'

interface WebSocketStatusProps {
  isConnected: boolean
  isConnecting?: boolean
  showText?: boolean
}

export const WebSocketStatus: React.FC<WebSocketStatusProps> = ({
  isConnected,
  isConnecting = false,
  showText = true
}) => {
  const getStatusProps = () => {
    if (isConnecting) {
      return {
        color: 'warning' as const,
        icon: <ConnectingIcon />,
        label: showText ? 'Connecting...' : '',
        tooltip: 'Connecting to real-time updates'
      }
    }

    if (isConnected) {
      return {
        color: 'success' as const,
        icon: <ConnectedIcon />,
        label: showText ? 'Live' : '',
        tooltip: 'Connected - receiving real-time updates'
      }
    }

    return {
      color: 'error' as const,
      icon: <DisconnectedIcon />,
      label: showText ? 'Offline' : '',
      tooltip: 'Disconnected - no real-time updates'
    }
  }

  const { color, icon, label, tooltip } = getStatusProps()

  return (
    <Tooltip title={tooltip} arrow>
      <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
        <Chip
          icon={icon}
          label={label}
          color={color}
          size='small'
          variant='outlined'
          sx={{
            '& .MuiChip-icon': {
              fontSize: '16px'
            }
          }}
        />
      </Box>
    </Tooltip>
  )
}
