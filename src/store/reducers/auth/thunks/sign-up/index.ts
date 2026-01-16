import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { extractUserData } from 'utils'
import { AuthState, FrontendUserData } from 'types'
import { signUpPending } from './pending'
import { signUpFulfilled } from './fulfilled'
import { signUpRejected } from './rejected'

type SignUpSuccessPayload = {
  user: FrontendUserData
  needsConfirmation: boolean
}

type SignUpRejectedPayload = {
  error: string
}

export const signUp = createAsyncThunk<SignUpSuccessPayload, {
  username: string
  password: string
  email: string
  avatar?: string | null
}, {
  rejectValue: SignUpRejectedPayload
}>(
  'auth/signUp',
  async (
    {
      username,
      password,
      email,
      avatar
    }: {
      username: string
      password: string
      email: string
      avatar?: string | null
    },
    { rejectWithValue }
  ) => {
    try {
      // Process avatar data for Cognito custom attribute
      // Avatar is now always a string (JSON config or S3 key with prefix)
      const avatarAttribute: string | undefined = avatar || undefined

      // Sign up with Cognito using email as username
      const signUpAttributes: any = { email }

      // Add custom avatar attribute if we have avatar data
      if (avatarAttribute) {
        signUpAttributes['custom:avatar'] = avatarAttribute
      }

      // Add custom username attribute
      signUpAttributes['custom:username'] = username

      console.log('Sign up attributes being sent:', {
        email,
        username,
        avatarAttribute: avatarAttribute ? 'present' : 'not provided',
        signUpAttributes
      })

      const { user } = await Auth.signUp({
        username: email, // Use email as Cognito username
        password,
        attributes: signUpAttributes
      })

      console.log('Sign up successful with attributes:', {
        avatarAttribute: avatarAttribute ? 'sent' : 'not sent',
        username: username
      })

      const userData = extractUserData(user)

      // Ensure the user data has the email set correctly for confirmation
      const userDataWithEmail = {
        ...userData,
        email: email,
        username: email // Cognito username is the email
      }

      return {
        user: userDataWithEmail,
        needsConfirmation: true
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred during sign up'
      return rejectWithValue({ error: errorMessage })
    }
  }
)

// Reducer handlers for this thunk
export const addSignUpCases = (builder: ActionReducerMapBuilder<AuthState>) => {
  builder
    .addCase(signUp.pending, signUpPending)
    .addCase(signUp.fulfilled, signUpFulfilled)
    .addCase(signUp.rejected, signUpRejected)
}
