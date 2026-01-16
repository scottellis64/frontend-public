import React, { useState, useRef, useEffect } from 'react'
import { Chip, TextField, Box, IconButton } from '@mui/material'
import {
  Edit as EditIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material'
import type { AudioRegion } from 'types'

interface EditableRegionChipProps {
  region: AudioRegion
  isActive: boolean
  onPlay: () => void
  onDelete: () => void
  onLabelChange: (newLabel: string) => void
  formatTime: (time: number) => string
  maxDisplayLength?: number
}

export const EditableRegionChip: React.FC<EditableRegionChipProps> = ({
  region,
  isActive,
  onPlay,
  onDelete,
  onLabelChange,
  formatTime,
  maxDisplayLength = 20
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(region.label || '')
  const textFieldRef = useRef<HTMLInputElement>(null)
  const chipRef = useRef<HTMLDivElement>(null)

  // Check if the label is too long to display
  const displayLabel = region.label || `Region ${region.id.slice(0, 8)}`
  const isLabelTooLong = displayLabel.length > maxDisplayLength
  const truncatedLabel = isLabelTooLong
    ? `${displayLabel.slice(0, maxDisplayLength)}...`
    : displayLabel

  // Focus text field when editing starts
  useEffect(() => {
    if (isEditing && textFieldRef.current) {
      const inputElement = textFieldRef.current.querySelector('input')
      if (inputElement) {
        inputElement.focus()
        inputElement.select()
      }
    }
  }, [isEditing])

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
    setEditValue(region.label || '')
  }

  const handleSave = () => {
    onLabelChange(editValue.trim())
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValue(region.label || '')
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleCancel()
    }
  }

  const handleChipClick = () => {
    if (!isEditing) {
      onPlay()
    }
  }

  if (isEditing) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <TextField
          ref={textFieldRef}
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          size='small'
          variant='outlined'
          sx={{
            minWidth: 120,
            '& .MuiOutlinedInput-root': {
              height: 32,
              fontSize: '0.75rem'
            }
          }}
          placeholder='Region name'
        />
        <IconButton
          size='small'
          onClick={handleSave}
          color='primary'
          sx={{ width: 24, height: 24 }}
        >
          <CheckIcon fontSize='small' />
        </IconButton>
        <IconButton
          size='small'
          onClick={handleCancel}
          sx={{ width: 24, height: 24 }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </Box>
    )
  }

  const chipContent = (
    <Chip
      ref={chipRef}
      label={`${formatTime(region.start)} - ${formatTime(region.end)}${
        region.loop ? ' 🔄' : ''
      }`}
      onClick={handleChipClick}
      color={isActive ? 'primary' : 'default'}
      variant={isActive ? 'filled' : 'outlined'}
      size='small'
      sx={{
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: isActive ? 'primary.dark' : 'action.hover'
        }
      }}
      onDelete={onDelete}
      deleteIcon={<CloseIcon fontSize='small' />}
    />
  )

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {chipContent}

      {/* Region label with edit functionality */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: 'action.hover',
              borderRadius: 1
            },
            px: 0.5,
            py: 0.25
          }}
          onClick={handleEditClick}
        >
          <span style={{ fontSize: '0.75rem', color: 'text.secondary' }}>
            {truncatedLabel}
          </span>
          <EditIcon
            fontSize='small'
            sx={{
              fontSize: '0.75rem',
              color: 'text.secondary',
              opacity: 0.7
            }}
          />
        </Box>
      </Box>
    </Box>
  )
}

EditableRegionChip.displayName = 'EditableRegionChip'
