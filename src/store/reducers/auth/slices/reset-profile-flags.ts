import { AuthState } from 'types'

export const resetProfileFlags = (state: AuthState) => {
  state.profileLoading = false
  state.profileLoaded = false

  return state
}
