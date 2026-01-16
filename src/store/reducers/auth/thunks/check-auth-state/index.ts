import { createAsyncThunk, ActionReducerMapBuilder } from '@reduxjs/toolkit'
import { Auth } from 'aws-amplify'
import { extractUserData } from 'utils'
import { AuthState } from 'types'
import { checkAuthStatePending } from './pending'
import { checkAuthStateFulfilled } from './fulfilled'
import { checkAuthStateRejected } from './rejected'

export const checkAuthState = createAsyncThunk(
  'auth/checkAuthState',
  async () => {
    try {
      const user = await Auth.currentAuthenticatedUser()
      const userData = extractUserData(user)

      return {
        isAuthenticated: true,
        user: userData,
        loading: false,
        needsConfirmation: false
      }
    } catch {
      return {
        isAuthenticated: false,
        user: null,
        loading: false,
        needsConfirmation: false
      }
    }
  }
)

// Reducer handlers for this thunk
export const addCheckAuthStateCases = (
  builder: ActionReducerMapBuilder<AuthState>
) => {
  builder
    .addCase(checkAuthState.pending, checkAuthStatePending)
    .addCase(checkAuthState.fulfilled, checkAuthStateFulfilled)
    .addCase(checkAuthState.rejected, checkAuthStateRejected)
}
