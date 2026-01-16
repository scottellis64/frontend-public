import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
  Alert,
  CircularProgress
} from '@mui/material'

import { SignUp } from '../sign_up'
import { useAuthentication } from 'hooks'

export const SignIn: React.FC = () => {
  const {
    username,
    setUsername,
    password,
    setPassword,
    signInUser,
    loading,
    error,
    needsConfirmation,
    confirmationCode,
    setConfirmationCode,
    confirmSignUpUser,
    passwordResetRequired,
    completePasswordResetUser,
    isAuthenticated,
    user
  } = useAuthentication()
  const navigate = useNavigate()

  const [showSignUp, setShowSignUp] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [resetConfirmationCode, setResetConfirmationCode] = useState('')

  // Auto-navigate when user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await signInUser(username, password)
      // Navigation will be handled by the useEffect above
    } catch {
      // Error is handled by the auth slice
    }
  }

  const handleConfirmation = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Use the user email from Redux state (set during sign-up), fallback to username
      const cognitoUsername = user?.email || user?.username || username

      console.log('SignIn confirmation debug:', {
        userEmail: user?.email,
        userUsername: user?.username,
        username,
        cognitoUsername
      })

      if (!cognitoUsername) {
        console.error('No username available for confirmation in SignIn!')
        return
      }

      // Pass the password for auto sign-in after confirmation
      await confirmSignUpUser(cognitoUsername, confirmationCode, password)
      // Navigation will be handled by the useEffect above when isAuthenticated becomes true
    } catch {
      // Error is handled by the auth slice
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Use the user email from Redux state (set during sign-in attempt), fallback to username
      const cognitoUsername = user?.email || user?.username || username

      console.log('Password reset debug:', {
        userEmail: user?.email,
        userUsername: user?.username,
        username,
        cognitoUsername
      })

      if (!cognitoUsername) {
        console.error('No username available for password reset in SignIn!')
        return
      }

      await completePasswordResetUser(
        cognitoUsername,
        newPassword,
        resetConfirmationCode
      )
      // Navigation will be handled by the useEffect above when isAuthenticated becomes true
    } catch {
      // Error is handled by the auth slice
    }
  }

  if (showSignUp) {
    return (
      <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Create an Account
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            Already have an account?{' '}
            <Link component='button' onClick={() => setShowSignUp(false)}>
              Sign in
            </Link>
          </Typography>
          <SignUp onSuccess={() => setShowSignUp(false)} />
        </Paper>
      </Box>
    )
  }

  if (needsConfirmation) {
    return (
      <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Confirm Your Account
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            Please check your email for the confirmation code to complete your
            registration.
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
                'Confirm Account'
              )}
            </Button>
          </form>
        </Paper>
      </Box>
    )
  }

  if (passwordResetRequired) {
    return (
      <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
        <Paper elevation={3} sx={{ p: 4 }}>
          <Typography variant='h5' component='h1' gutterBottom>
            Reset Your Password
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            Your password has expired and must be reset. A confirmation code has
            been sent to your email. Please enter the code and a new password
            below.
          </Typography>

          {error && (
            <Alert severity='error' sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handlePasswordReset}>
            <TextField
              fullWidth
              label='Confirmation Code'
              value={resetConfirmationCode}
              onChange={e => setResetConfirmationCode(e.target.value)}
              margin='normal'
              required
              autoFocus
              helperText='Enter the confirmation code sent to your email'
              inputProps={{
                autoComplete: 'one-time-code'
              }}
            />
            <TextField
              fullWidth
              label='New Password'
              type='password'
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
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
                  <span>Resetting Password...</span>
                </Box>
              ) : (
                'Reset Password'
              )}
            </Button>
          </form>
        </Paper>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant='h5' component='h1' gutterBottom>
          Sign In to FretStop
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          Don't have an account?{' '}
          <Link component='button' onClick={() => setShowSignUp(true)}>
            Sign up
          </Link>
        </Typography>

        {error && (
          <Alert severity='error' sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label='Email Address'
            type='email'
            value={username}
            onChange={e => setUsername(e.target.value)}
            margin='normal'
            required
            autoFocus
            helperText='Enter the email address you used to sign up'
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
              autoComplete: 'current-password'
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
                <span>Signing in...</span>
              </Box>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>
      </Paper>
    </Box>
  )
}
