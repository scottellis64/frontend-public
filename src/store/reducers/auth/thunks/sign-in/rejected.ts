import { AuthState, FrontendUserData } from 'types'

type SignInRejectedPayload = {
  needsConfirmation?: boolean
  passwordResetRequired?: boolean
  user?: FrontendUserData
  error: string
}

export const signInRejected = (state: AuthState, action: any): void => {
  state.loading = false

  const payload = action.payload as SignInRejectedPayload

  if (payload?.needsConfirmation && payload.user) {
    state.needsConfirmation = true
    state.user = payload.user
  }

  if (payload?.passwordResetRequired && payload.user) {
    state.passwordResetRequired = true
    state.user = payload.user
  }

  state.error = payload?.error || 'Sign in failed'
}
