import { AuthState } from 'types'

export const signUpPending = (state: AuthState): void => {
  state.loading = true
  state.error = null
}
