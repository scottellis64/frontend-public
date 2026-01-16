import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { AuthState } from 'types'
import { extractUserData } from 'utils'
import { confirmSignUpPending } from './pending'
import { confirmSignUpFulfilled } from './fulfilled'
import { confirmSignUpRejected } from './rejected'

export const confirmSignUp = createAsyncThunk(
  'auth/confirmSignUp',
  async (
    {
      username,
      code,
      password
    }: { username: string; code: string; password?: string },
    { rejectWithValue }
  ) => {
    try {
      console.log(
        'Starting confirmation process for:',
        username,
        'with code:',
        code
      )

      await Auth.confirmSignUp(username, code)
      console.log('Confirmation successful for:', username)

      // If password is provided, automatically sign in the user after confirmation
      if (password) {
        try {
          console.log('Auto sign-in after confirmation for:', username)
          const user = await Auth.signIn(username, password)
          const userData = extractUserData(user)

          console.log('Auto sign-in successful after confirmation:', {
            hasAvatar: !!userData.avatarUrl,
            userName: userData.userName,
            hasCompleteProfile: !!(userData.id && userData.awsId)
          })

          return {
            success: true,
            needsConfirmation: false,
            userData,
            isAuthenticated: true
          }
        } catch (signInError) {
          console.error('Auto sign-in after confirmation failed:', signInError)
          // If auto sign-in fails, just return confirmation success
          // User can sign in manually
          return {
            success: true,
            needsConfirmation: false
          }
        }
      }

      // Just return success - user can sign in manually afterward
      return {
        success: true,
        needsConfirmation: false
      }
    } catch (error) {
      console.error('Confirm sign up error:', error)
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred during confirmation'

      // Check for specific confirmation errors
      if (errorMessage.includes('CodeMismatchException')) {
        return rejectWithValue({
          error:
            'Invalid confirmation code. Please check your email and try again.'
        })
      } else if (errorMessage.includes('ExpiredCodeException')) {
        return rejectWithValue({
          error: 'Confirmation code has expired. Please request a new one.'
        })
      } else if (errorMessage.includes('NotAuthorizedException')) {
        return rejectWithValue({
          error: 'User is already confirmed or the code is invalid.'
        })
      } else {
        return rejectWithValue({ error: errorMessage })
      }
    }
  }
)

// Reducer handlers for this thunk
export const addConfirmSignUpCases = (
  builder: ActionReducerMapBuilder<AuthState>
) => {
  builder
    .addCase(confirmSignUp.pending, confirmSignUpPending)
    .addCase(confirmSignUp.fulfilled, confirmSignUpFulfilled)
    .addCase(confirmSignUp.rejected, confirmSignUpRejected)
}
