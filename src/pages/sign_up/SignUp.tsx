import React, { useState } from 'react'
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material'

import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material'

import { useAuthentication } from 'hooks'
import { AvatarSelector } from 'components'
import { AvatarRenderer } from '../../components/avatar/AvatarRenderer'

interface SignUpProps {
  onSuccess: () => void
}

export const SignUp: React.FC<SignUpProps> = ({ onSuccess }) => {
  const {
    username,
    setUsername,
    password,
    setPassword,
    email,
    setEmail,
    confirmationCode,
    setConfirmationCode,
    signUpUser,
    confirmSignUpUser,
    needsConfirmation,
    loading,
    error,
    user
  } = useAuthentication()

  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null)
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate username format
    const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/
    if (!usernameRegex.test(username)) {
      alert(
        'Username must be 3-30 characters and contain only letters, numbers, and underscores'
      )
      return
    }

    try {
      await signUpUser(username, password, email, selectedAvatar)
    } catch {
      // Error is handled by the auth slice
    }
  }

  const handleConfirmation = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Use the user email from Redux state (set during sign-up), fallback to local email
      const cognitoUsername = user?.email || user?.username || email

      console.log('Confirmation debug:', {
        userEmail: user?.email,
        userUsername: user?.username,
        localEmail: email,
        cognitoUsername,
        confirmationCode
      })

      if (!cognitoUsername) {
        console.error('No username available for confirmation!')
        return
      }

      // Pass the password for auto sign-in after confirmation
      await confirmSignUpUser(cognitoUsername, confirmationCode, password)
      // User is automatically signed in after confirmation, so navigate to home
      onSuccess()
    } catch {
      // Error is handled by the auth slice
    }
  }

  const handleAvatarSelect = (avatar: string) => {
    setSelectedAvatar(avatar)
    setIsAvatarSelectorOpen(false)
  }

  if (needsConfirmation) {
    return (
      <Box>
        <Typography variant='h6' gutterBottom>
          Confirm Your Account
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          Please check your email for the confirmation code.
        </Typography>

        {error && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleConfirmation}>
          <TextField
            fullWidth
            label='Confirmation Code'
            value={confirmationCode}
            onChange={e => setConfirmationCode(e.target.value)}
            margin='normal'
            required
            autoFocus
          />
          <Button
            type='submit'
            fullWidth
            variant='contained'
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <span>Confirming...</span>
              </Box>
            ) : (
              'Confirm Sign Up'
            )}
          </Button>
        </form>
      </Box>
    )
  }

  return (
    <Box>
      {error && (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        {/* Avatar Selection */}
        <Box
          display='flex'
          flexDirection='column'
          alignItems='center'
          gap={2}
          sx={{ mb: 3 }}
        >
          <Box position='relative'>
            <AvatarRenderer
              avatar={selectedAvatar}
              fallback={username?.charAt(0)?.toUpperCase() || 'U'}
              size={80}
              sx={{
                bgcolor: 'primary.main',
                cursor: 'pointer'
              }}
              onClick={() => setIsAvatarSelectorOpen(true)}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                bgcolor: 'background.paper',
                border: 1,
                borderColor: 'divider',
                cursor: 'pointer',
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '&:hover': {
                  bgcolor: 'action.hover'
                }
              }}
              onClick={() => setIsAvatarSelectorOpen(true)}
            >
              <PhotoCameraIcon fontSize='small' />
            </Box>
          </Box>
          <Button
            variant='outlined'
            size='small'
            onClick={() => setIsAvatarSelectorOpen(true)}
          >
            Choose Avatar
          </Button>
          <Typography
            variant='caption'
            color='text.secondary'
            textAlign='center'
          >
            Select a music-themed avatar or upload your own
          </Typography>
        </Box>

        <TextField
          fullWidth
          label='Choose a Username'
          value={username}
          onChange={e => setUsername(e.target.value)}
          margin='normal'
          required
          autoFocus
          helperText='3-30 characters, letters, numbers, and underscores only'
          inputProps={{
            pattern: '^[a-zA-Z0-9_]{3,30}$',
            title:
              'Username must be 3-30 characters and contain only letters, numbers, and underscores',
            autoComplete: 'username'
          }}
        />
        <TextField
          fullWidth
          label='Email Address'
          type='email'
          value={email}
          onChange={e => setEmail(e.target.value)}
          margin='normal'
          required
          helperText='This will be used for login and account recovery'
          inputProps={{
            autoComplete: 'email'
          }}
        />
        <TextField
          fullWidth
          label='Password'
          type='password'
          value={password}
          onChange={e => setPassword(e.target.value)}
          margin='normal'
          required
          inputProps={{
            autoComplete: 'new-password'
          }}
        />
        <Button
          type='submit'
          fullWidth
          variant='contained'
          sx={{ mt: 3 }}
          disabled={loading}
        >
          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} />
              <span>Creating account...</span>
            </Box>
          ) : (
            'Sign Up'
          )}
        </Button>
      </form>

      <AvatarSelector
        open={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        onSelect={handleAvatarSelect}
        currentAvatar={
          typeof selectedAvatar === 'string' ? selectedAvatar : null
        }
      />
    </Box>
  )
}
