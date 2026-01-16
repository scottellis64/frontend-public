import React from 'react'
import {
  Avatar as MuiAvatar,
  AvatarProps as MuiAvatarProps,
  CircularProgress,
  Box
} from '@mui/material'
import { Avatar } from './Avatar'
import { AvatarConfig } from '@fretstop/types'

// Type for plain avatar configuration objects (Dicebear configs)
interface AvatarConfigObject {
  seed: string
  style: string
  options?: Record<string, any>
  id?: string
  name?: string
}

interface AvatarRendererProps extends Omit<MuiAvatarProps, 'src'> {
  avatar?:
    | string
    | File
    | AvatarConfig
    | AvatarConfigObject
    | Record<string, any>
    | null
  fallback?: string
  size?: number
  loading?: boolean
}

export const AvatarRenderer: React.FC<AvatarRendererProps> = ({
  avatar,
  fallback = 'U',
  size = 40,
  loading = false,
  sx,
  ...muiProps
}) => {
  // Show loading indicator if loading
  if (loading) {
    return (
      <Box
        sx={{
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          ...sx
        }}
      >
        <CircularProgress size={size * 0.4} />
      </Box>
    )
  }

  // If avatar is a File, create object URL
  if (avatar instanceof File) {
    return (
      <MuiAvatar
        {...muiProps}
        src={URL.createObjectURL(avatar)}
        sx={{
          width: size,
          height: size,
          fontSize: size * 0.4,
          ...sx
        }}
      >
        {fallback}
      </MuiAvatar>
    )
  }

  // If avatar is a URL (http, https, or data URL)
  if (
    typeof avatar === 'string' &&
    (avatar.startsWith('http') || avatar.startsWith('data:'))
  ) {
    return (
      <MuiAvatar
        {...muiProps}
        src={avatar}
        sx={{
          width: size,
          height: size,
          fontSize: size * 0.4,
          ...sx
        }}
      >
        {fallback}
      </MuiAvatar>
    )
  }

  // If avatar is an AvatarConfig object
  if (avatar && typeof avatar === 'object' && 'config' in avatar) {
    const config = avatar.config as any

    // Handle base64 data
    if (config?.type === 'base64' && config?.data) {
      return (
        <MuiAvatar
          {...muiProps}
          src={config.data}
          sx={{
            width: size,
            height: size,
            fontSize: size * 0.4,
            ...sx
          }}
        >
          {fallback}
        </MuiAvatar>
      )
    }

    // Handle uploaded images (S3)
    if (config?.type === 'uploaded' && config?.url) {
      return (
        <MuiAvatar
          {...muiProps}
          src={config.url}
          sx={{
            width: size,
            height: size,
            fontSize: size * 0.4,
            ...sx
          }}
        >
          {fallback}
        </MuiAvatar>
      )
    }

    // Handle Dicebear configs in AvatarConfig
    if (config?.seed && config?.style) {
      return (
        <Avatar
          seed={config.seed}
          avatarStyle={config.style}
          size={size}
          options={config.options}
          fallback={fallback}
          sx={sx}
        />
      )
    }
  }

  // If avatar is a plain avatar configuration object (Dicebear config)
  if (
    avatar &&
    typeof avatar === 'object' &&
    !(avatar instanceof File) &&
    !('config' in avatar)
  ) {
    const config = avatar as any

    // Handle plain Dicebear config objects
    if (config?.seed && config?.style) {
      return (
        <Avatar
          seed={config.seed}
          avatarStyle={config.style}
          size={size}
          options={config.options}
          fallback={fallback}
          sx={sx}
        />
      )
    }
  }

  // If avatar is a Dicebear config (JSON string)
  if (typeof avatar === 'string' && avatar.startsWith('{')) {
    try {
      const config = JSON.parse(avatar)
      return (
        <Avatar
          seed={config.seed}
          avatarStyle={config.style}
          size={size}
          options={config.options}
          fallback={fallback}
          sx={sx}
        />
      )
    } catch (error) {
      console.error('Failed to parse avatar config:', error)
      // Fallback to initials
      return (
        <MuiAvatar
          {...muiProps}
          sx={{
            width: size,
            height: size,
            fontSize: size * 0.4,
            ...sx
          }}
        >
          {fallback}
        </MuiAvatar>
      )
    }
  }

  // Default fallback - use Dicebear avatar based on fallback text
  if (!avatar) {
    return (
      <Avatar
        seed={fallback}
        avatarStyle='avataaars'
        size={size}
        fallback={fallback}
        sx={sx}
      />
    )
  }

  // Default fallback for other cases
  return (
    <MuiAvatar
      {...muiProps}
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        ...sx
      }}
    >
      {fallback}
    </MuiAvatar>
  )
}
