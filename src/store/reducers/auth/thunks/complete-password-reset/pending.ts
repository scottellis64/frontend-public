import { AuthState } from 'types'

export const completePasswordResetPending = (state: AuthState): void => {
  state.loading = true
  state.error = null
}
