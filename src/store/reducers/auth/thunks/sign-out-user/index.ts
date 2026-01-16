import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { AuthState } from 'types'
import { signOutUserFulfilled } from './fulfilled'
import { signOutUserRejected } from './rejected'

export const signOutUser = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    try {
      await Auth.signOut()

      return { success: true }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An error occurred during sign out'
      return rejectWithValue({ error: errorMessage })
    }
  }
)

// Reducer handlers for this thunk
export const addSignOutUserCases = (
  builder: ActionReducerMapBuilder<AuthState>
) => {
  builder
    .addCase(signOutUser.fulfilled, signOutUserFulfilled)
    .addCase(signOutUser.rejected, signOutUserRejected)
}
