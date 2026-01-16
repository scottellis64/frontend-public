import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { extractUserData } from 'utils'
import { AuthState } from 'types'
import { signInPending } from './pending'
import { signInFulfilled } from './fulfilled'
import { signInRejected } from './rejected'

export const signIn = createAsyncThunk(
  'auth/signIn',
  async (
    { username, password }: { username: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const user = await Auth.signIn(username, password)
      const userData = extractUserData(user)

      return {
        success: true,
        userData
      }
    } catch (error) {
      console.error('Sign in error:', error)

      // Check if this is an unconfirmed user error
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred during sign in'
      const isUnconfirmedUser =
        errorMessage.includes('UserNotConfirmedException') ||
        errorMessage.includes('User is not confirmed') ||
        errorMessage.includes('not confirmed')

      if (isUnconfirmedUser) {
        return rejectWithValue({
          needsConfirmation: true,
          user: { username, email: username },
          error:
            'Please check your email and confirm your account before signing in.'
        })
      }

      // Check if this is a password reset required error
      const isPasswordResetRequired =
        errorMessage.includes('PasswordResetRequiredException') ||
        errorMessage.includes('Password reset required for the user')

      if (isPasswordResetRequired) {
        return rejectWithValue({
          passwordResetRequired: true,
          user: { username, email: username },
          error:
            'Your password has expired and must be reset. Please enter a new password.'
        })
      }

      return rejectWithValue({ error: errorMessage })
    }
  }
)

// Reducer handlers for this thunk
export const addSignInCases = (builder: ActionReducerMapBuilder<AuthState>) => {
  builder
    .addCase(signIn.pending, signInPending)
    .addCase(signIn.fulfilled, signInFulfilled)
    .addCase(signIn.rejected, signInRejected)
}
