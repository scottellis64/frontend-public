import { AuthState } from 'types'

type CompletePasswordResetRejectedPayload = {
  error: string
}

export const completePasswordResetRejected = (state: AuthState, action: any): void => {
  state.loading = false

  const payload = action.payload as CompletePasswordResetRejectedPayload
  state.error = payload?.error || 'Password reset failed'
}
