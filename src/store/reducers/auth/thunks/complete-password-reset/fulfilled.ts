import { AuthState, FrontendUserData } from 'types'

type CompletePasswordResetFulfilledPayload = {
  success: boolean
  userData: FrontendUserData
}

export const completePasswordResetFulfilled = (
  state: AuthState,
  action: any
): void => {
  state.loading = false
  state.error = null

  const payload = action.payload as CompletePasswordResetFulfilledPayload

  if (payload.success && payload.userData) {
    state.isAuthenticated = true
    state.user = payload.userData
    state.passwordResetRequired = false
    state.needsConfirmation = false
  }
}
