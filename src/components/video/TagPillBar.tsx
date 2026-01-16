import React from 'react'
import { Box, Chip, Typography } from '@mui/material'
import { TagStatsManifest } from '@fretstop/types'

interface TagPillBarProps {
  tagStats: TagStatsManifest[]
  selectedTags: string[]
  onTagToggle: (tagName: string) => void
  loading?: boolean
}

export const TagPillBar: React.FC<TagPillBarProps> = ({
  tagStats,
  selectedTags,
  onTagToggle,
  loading = false
}) => {
  if (loading) {
    return (
      <Box sx={{ py: 2 }}>
        <Typography variant='body2' color='text.secondary'>
          Loading tags...
        </Typography>
      </Box>
    )
  }

  if (tagStats.length === 0) {
    return (
      <Box sx={{ py: 2 }}>
        <Typography variant='body2' color='text.secondary'>
          No tags available. Add some tags to your videos to see them here.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant='h6' gutterBottom>
        Filter by Tags
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          alignItems: 'center'
        }}
      >
        <Chip
          label='All Videos'
          onClick={() => {
            // Clear all selected tags
            selectedTags.forEach(tag => onTagToggle(tag))
          }}
          variant={selectedTags.length === 0 ? 'filled' : 'outlined'}
          color={selectedTags.length === 0 ? 'primary' : 'default'}
          sx={{ cursor: 'pointer' }}
        />
        {tagStats.map(({ tagName, count }) => {
          const isSelected = selectedTags.includes(tagName)
          return (
            <Chip
              key={`tag-pill-${tagName}`}
              label={`${tagName} (${count})`}
              onClick={() => onTagToggle(tagName)}
              variant={isSelected ? 'filled' : 'outlined'}
              color={isSelected ? 'primary' : 'default'}
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  backgroundColor: isSelected ? 'primary.dark' : 'action.hover'
                }
              }}
            />
          )
        })}
      </Box>
    </Box>
  )
}
