import { AuthState } from 'types'

type ConfirmSignUpRejectedPayload = {
  error: string
}

export const confirmSignUpRejected = (state: AuthState, action: any): void => {
  state.loading = false
  const payload = action.payload as ConfirmSignUpRejectedPayload
  state.error = payload?.error || 'Confirmation failed'
}
