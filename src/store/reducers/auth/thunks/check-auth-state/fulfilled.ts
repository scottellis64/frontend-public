import { AuthState, FrontendUserData } from 'types'
import { PayloadAction } from '@reduxjs/toolkit'

type CheckAuthStateSuccessPayload = {
  isAuthenticated: boolean
  user: FrontendUserData | null
  loading: boolean
  needsConfirmation: boolean
}

export const checkAuthStateFulfilled = (
  state: AuthState,
  action: PayloadAction<CheckAuthStateSuccessPayload>
): void => {
  console.log('checkAuthState.fulfilled - Processing auth check result')

  if (action.payload) {
    state.isAuthenticated = action.payload.isAuthenticated
    state.loading = action.payload.loading
    state.needsConfirmation = action.payload.needsConfirmation

    if (action.payload.user) {
      // Set the complete user data (including avatar)
      state.user = action.payload.user

      // Determine if we have complete profile data based on database fields
      const hasCompleteProfile = !!(
        action.payload.user.id && action.payload.user.awsId
      )
      state.profileLoaded = hasCompleteProfile
      state.profileLoading = false

      console.log('checkAuthState complete:', {
        hasCompleteProfile,
        hasAvatar: !!action.payload.user.avatarUrl,
        userName: action.payload.user.userName
      })
    }
  }
}
