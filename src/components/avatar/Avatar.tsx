import React from 'react'
import {
  Avatar as MuiAvatar,
  AvatarProps as MuiAvatarProps,
  Box,
  CircularProgress
} from '@mui/material'
import { createAvatar } from '@dicebear/core'
import {
  avataaars,
  bottts,
  identicon,
  initials,
  lorelei,
  micah,
  miniavs,
  personas,
  shapes,
  thumbs
} from '@dicebear/collection'
import { AvatarStyle } from 'types'

export interface CustomAvatarProps
  extends Omit<MuiAvatarProps, 'src' | 'style'> {
  /** Seed for generating consistent avatars */
  seed?: string
  /** Avatar style from Dicebear collection */
  avatarStyle?: AvatarStyle
  /** Size in pixels (default: 40) */
  size?: number
  /** Custom options for the avatar style */
  options?: Record<string, any>
  /** Fallback to show if avatar generation fails */
  fallback?: string
}

// Helper function to deep compare options objects
const optionsEqual = (
  a: Record<string, any>,
  b: Record<string, any>
): boolean => {
  return JSON.stringify(a) === JSON.stringify(b)
}

export const Avatar: React.FC<CustomAvatarProps> = React.memo(
  ({
    seed = 'default',
    avatarStyle = 'avataaars',
    size = 40,
    options = {},
    fallback,
    sx,
    ...muiProps
  }) => {
    const [avatarUrl, setAvatarUrl] = React.useState<string>('')
    const [error, setError] = React.useState<boolean>(false)
    const [isGenerating, setIsGenerating] = React.useState<boolean>(true)

    // Store previous values to prevent unnecessary regeneration
    const prevValues = React.useRef<{
      seed: string
      avatarStyle: AvatarStyle
      size: number
      options: Record<string, any>
      initialized: boolean
    }>({
      seed: '',
      avatarStyle: 'avataaars',
      size: 0,
      options: {},
      initialized: false
    })

    React.useEffect(() => {
      // Always generate on first render
      if (!prevValues.current.initialized) {
        prevValues.current = {
          seed,
          avatarStyle,
          size,
          options,
          initialized: true
        }
      } else {
        // Only regenerate if values actually changed
        const hasChanged =
          prevValues.current.seed !== seed ||
          prevValues.current.avatarStyle !== avatarStyle ||
          prevValues.current.size !== size ||
          !optionsEqual(prevValues.current.options, options)

        if (!hasChanged) {
          return
        }

        // Update previous values
        prevValues.current = {
          seed,
          avatarStyle,
          size,
          options,
          initialized: true
        }
      }

      setIsGenerating(true)
      setError(false)

      try {
        let avatar

        switch (avatarStyle) {
          case 'avataaars':
            avatar = createAvatar(avataaars, { seed, size, ...options })
            break
          case 'bottts':
            avatar = createAvatar(bottts, { seed, size, ...options })
            break
          case 'identicon':
            avatar = createAvatar(identicon, { seed, size, ...options })
            break
          case 'initials':
            avatar = createAvatar(initials, { seed, size, ...options })
            break
          case 'lorelei':
            avatar = createAvatar(lorelei, { seed, size, ...options })
            break
          case 'micah':
            avatar = createAvatar(micah, { seed, size, ...options })
            break
          case 'miniavs':
            avatar = createAvatar(miniavs, { seed, size, ...options })
            break
          case 'personas':
            avatar = createAvatar(personas, { seed, size, ...options })
            break
          case 'shapes':
            avatar = createAvatar(shapes, { seed, size, ...options })
            break
          case 'thumbs':
            avatar = createAvatar(thumbs, { seed, size, ...options })
            break
          default:
            avatar = createAvatar(avataaars, { seed, size, ...options })
        }

        const svg = avatar.toDataUri()
        setAvatarUrl(svg)
        setError(false)
        setIsGenerating(false)
      } catch (err) {
        console.error('Avatar generation failed:', err)
        setError(true)
        setIsGenerating(false)
      }
    }, [seed, avatarStyle, size, options]) // Re-added options to dependencies for proper tracking

    const handleError = React.useCallback(() => {
      setError(true)
    }, [])

    // Show loading indicator while generating
    if (isGenerating) {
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

    // If there's an error or no avatar URL, show fallback
    if (error || !avatarUrl) {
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
          {fallback || seed.charAt(0).toUpperCase()}
        </MuiAvatar>
      )
    }

    return (
      <MuiAvatar
        {...muiProps}
        src={avatarUrl}
        onError={handleError}
        sx={{
          width: size,
          height: size,
          ...sx
        }}
      />
    )
  },
  (prevProps, nextProps) => {
    // Custom comparison function for React.memo
    return (
      prevProps.seed === nextProps.seed &&
      prevProps.avatarStyle === nextProps.avatarStyle &&
      prevProps.size === nextProps.size &&
      optionsEqual(prevProps.options || {}, nextProps.options || {}) &&
      prevProps.fallback === nextProps.fallback
    )
  }
)

// Convenience components for specific styles
export const AvataaarsAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='avataaars' />

export const BotttsAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='bottts' />

export const IdenticonAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='identicon' />

export const InitialsAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='initials' />

export const LoreleiAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='lorelei' />

export const MicahAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='micah' />

export const PersonasAvatar: React.FC<
  Omit<CustomAvatarProps, 'avatarStyle'>
> = props => <Avatar {...props} avatarStyle='personas' />

export default Avatar
