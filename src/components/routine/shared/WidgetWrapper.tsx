import React from 'react'
import { Box, Typography, IconButton, Tooltip } from '@mui/material'
import { Settings as SettingsIcon, Info as InfoIcon } from '@mui/icons-material'
import { useWidgetContext } from './WidgetContext'

export interface WidgetWrapperProps {
  title: string
  children: React.ReactNode
  onConfigure?: () => void
  onInfo?: () => void
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = React.memo(
  ({ title, children, onConfigure, onInfo }) => {
    const { layout } = useWidgetContext()

    // For tab layout, render minimal content without wrapper UI
    if (layout === 'tab' || layout === 'minimal') {
      return <Box sx={{ height: '100%', width: '100%' }}>{children}</Box>
    }

    // For stack layout, render full wrapper UI
    return (
      <Box
        sx={{
          mb: 2,
          p: 2,
          border: '1px solid #ddd',
          borderRadius: 1,
          position: 'relative'
        }}
      >
        {/* Header with title and icons */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2
          }}
        >
          <Typography variant='subtitle1' sx={{ fontWeight: 500 }}>
            {title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title='Configure Widget'>
              <IconButton size='small' onClick={onConfigure}>
                <SettingsIcon fontSize='small' />
              </IconButton>
            </Tooltip>
            <Tooltip title='Widget Information'>
              <IconButton size='small' onClick={onInfo}>
                <InfoIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Widget content */}
        {children}
      </Box>
    )
  }
)

WidgetWrapper.displayName = 'WidgetWrapper'
