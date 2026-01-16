import { AuthState } from 'types'

export const signInPending = (state: AuthState): void => {
  state.loading = true
  state.error = null
}
