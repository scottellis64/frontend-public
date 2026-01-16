import { AuthState } from 'types'

export const signOutUserFulfilled = (state: AuthState): void => {
  state.isAuthenticated = false
  state.user = null
  state.error = null
  state.needsConfirmation = false
  state.profileLoaded = false
}
