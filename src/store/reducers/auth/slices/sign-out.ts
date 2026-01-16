import { AuthState } from 'types'

export const signOut = (state: AuthState) => {
  state.isAuthenticated = false
  state.user = null
  state.error = null
  state.needsConfirmation = false
  state.profileLoaded = false

  return state
}
