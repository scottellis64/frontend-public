import { AuthState, FrontendUserData } from 'types'
import { PayloadAction } from '@reduxjs/toolkit'

type SignInSuccessPayload = {
  success: boolean
  userData: FrontendUserData
}

export const signInFulfilled = (
  state: AuthState,
  action: PayloadAction<SignInSuccessPayload>
): void => {
  state.loading = false
  state.isAuthenticated = true
  state.needsConfirmation = false
  state.error = null

  // Set the complete user data (including avatar)
  state.user = action.payload.userData

  // Determine if we have complete profile data based on database fields
  const hasCompleteProfile = !!(
    action.payload.userData.id && action.payload.userData.awsId
  )
  state.profileLoaded = hasCompleteProfile
  state.profileLoading = false

  console.log('Sign-in complete:', {
    hasCompleteProfile,
    hasAvatar: !!action.payload.userData.avatarUrl,
    userName: action.payload.userData.userName
  })
}
