import { AuthState } from 'types'

type SignOutRejectedPayload = {
  error: string
}

export const signOutUserRejected = (state: AuthState, action: any): void => {
  const payload = action.payload as SignOutRejectedPayload
  state.error = payload?.error || 'Sign out failed'
}
