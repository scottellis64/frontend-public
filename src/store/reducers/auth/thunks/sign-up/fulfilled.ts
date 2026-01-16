import { AuthState, FrontendUserData } from 'types'
import { PayloadAction } from '@reduxjs/toolkit'

type SignUpSuccessPayload = {
  user: FrontendUserData
  needsConfirmation: boolean
}

export const signUpFulfilled = (
  state: AuthState,
  action: PayloadAction<SignUpSuccessPayload>
): void => {
  state.loading = false
  state.user = action.payload.user
  state.needsConfirmation = action.payload.needsConfirmation
}
