import { AuthState } from 'types'

type SignUpRejectedPayload = {
  error: string
}

export const signUpRejected = (state: AuthState, action: any): void => {
  state.loading = false
  const payload = action.payload as SignUpRejectedPayload
  state.error = payload?.error || 'Sign up failed'
}
