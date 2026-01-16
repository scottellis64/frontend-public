import { AuthState } from 'types'

export const checkAuthStateRejected = (state: AuthState): void => {
  state.isAuthenticated = false
  state.user = null
  state.loading = false
  state.needsConfirmation = false
}
