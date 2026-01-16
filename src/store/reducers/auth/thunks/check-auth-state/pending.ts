import { AuthState } from 'types'

export const checkAuthStatePending = (state: AuthState): void => {
  state.loading = true
}
