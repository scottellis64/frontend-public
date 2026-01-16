import { AuthState, FrontendUserData } from 'types'
import { PayloadAction } from '@reduxjs/toolkit'

type ConfirmSignUpSuccessPayload = {
  success: boolean
  needsConfirmation: boolean
  userData?: FrontendUserData
  isAuthenticated?: boolean
}

export const confirmSignUpFulfilled = (
  state: AuthState,
  action: PayloadAction<ConfirmSignUpSuccessPayload>
): void => {
  state.loading = false
  state.needsConfirmation = false
  state.error = null

  // If auto sign-in was successful, update authentication state
  if (action.payload.isAuthenticated && action.payload.userData) {
    state.isAuthenticated = true
    state.user = action.payload.userData

    // Determine if we have complete profile data based on database fields
    const hasCompleteProfile = !!(
      action.payload.userData.id && action.payload.userData.awsId
    )
    state.profileLoaded = hasCompleteProfile
    state.profileLoading = false

    console.log('Confirmation and auto sign-in complete:', {
      hasCompleteProfile,
      hasAvatar: !!action.payload.userData.avatarUrl,
      userName: action.payload.userData.userName
    })
  }
}
