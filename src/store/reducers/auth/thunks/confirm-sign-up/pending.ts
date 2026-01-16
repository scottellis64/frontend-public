import { AuthState } from 'types'

export const confirmSignUpPending = (state: AuthState): void => {
  state.loading = true
  state.error = null
}
