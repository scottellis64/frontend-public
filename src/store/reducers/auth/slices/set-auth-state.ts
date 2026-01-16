import { PayloadAction } from '@reduxjs/toolkit'
import { AuthState } from 'types'

export const setAuthState = (
  state: AuthState,
  action: PayloadAction<Partial<AuthState>>
) => {
  const newState = { ...state, ...action.payload }

  // Reset profile flags when user becomes authenticated
  // This ensures fresh profile data is loaded regardless of how authentication state is set
  if (action.payload.isAuthenticated && !state.isAuthenticated) {
    newState.profileLoaded = false
    newState.profileLoading = false
  }

  return newState
}
