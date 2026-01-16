import React from 'react'
import { Box, Chip, Tooltip } from '@mui/material'
import { useSelector } from 'react-redux'
import {
  Download as DownloadIcon,
  Error as ErrorIcon
} from '@mui/icons-material'
import { RootState } from 'store'

export const DownloadProgress: React.FC = () => {
  const downloadJobs = useSelector(
    (state: RootState) => state.video.downloadJobs
  )

  const activeJobs = downloadJobs.filter(
    job =>
      !job.status || job.status === 'PENDING' || job.status === 'IN_PROGRESS'
  )
  const failedJobs = downloadJobs.filter(job => job.status === 'FAILED')

  const activeDownloadsCount = activeJobs.length
  const failedDownloadsCount = failedJobs.length

  if (activeDownloadsCount === 0 && failedDownloadsCount === 0) {
    return null
  }

  const activeTooltip =
    activeDownloadsCount === 1
      ? `1 video download in progress`
      : `${activeDownloadsCount} video downloads in progress`

  const failedTooltip =
    failedDownloadsCount === 1
      ? `1 video download failed`
      : `${failedDownloadsCount} video downloads failed`

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {activeDownloadsCount > 0 && (
        <Tooltip title={activeTooltip} arrow>
          <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
            <Chip
              icon={<DownloadIcon />}
              label={activeDownloadsCount.toString()}
              color='primary'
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
      )}

      {failedDownloadsCount > 0 && (
        <Tooltip title={failedTooltip} arrow>
          <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
            <Chip
              icon={<ErrorIcon />}
              label={failedDownloadsCount.toString()}
              color='error'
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
      )}
    </Box>
  )
}
