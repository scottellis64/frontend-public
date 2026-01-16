import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { extractUserData } from 'utils'
import { AuthState } from 'types'
import { completePasswordResetPending } from './pending'
import { completePasswordResetFulfilled } from './fulfilled'
import { completePasswordResetRejected } from './rejected'

export const completePasswordReset = createAsyncThunk(
  'auth/completePasswordReset',
  async (
    {
      username,
      newPassword,
      confirmationCode
    }: { username: string; newPassword: string; confirmationCode?: string },
    { rejectWithValue }
  ) => {
    try {
      // For force password reset scenarios (PasswordResetRequiredException),
      // AWS Cognito has already sent a confirmation code. We just need to
      // submit the new password with that code using forgotPasswordSubmit.
      // DO NOT call Auth.forgotPassword() here as it will invalidate the
      // existing code and send a new one.
      
      if (!confirmationCode) {
        throw new Error('Confirmation code is required for password reset')
      }

      // Submit the new password with the confirmation code
      await Auth.forgotPasswordSubmit(
        username,
        confirmationCode,
        newPassword
      )

      // Attempt to sign in with the new password
      const user = await Auth.signIn(username, newPassword)
      const userData = extractUserData(user)

      return {
        success: true,
        userData
      }
    } catch (error) {
      console.error('Complete password reset error:', error)

      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred during password reset'

      return rejectWithValue({ error: errorMessage })
    }
  }
)

// Reducer handlers for this thunk
export const addCompletePasswordResetCases = (
  builder: ActionReducerMapBuilder<AuthState>
) => {
  builder
    .addCase(completePasswordReset.pending, completePasswordResetPending)
    .addCase(completePasswordReset.fulfilled, completePasswordResetFulfilled)
    .addCase(completePasswordReset.rejected, completePasswordResetRejected)
}
