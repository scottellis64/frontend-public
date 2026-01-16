import { PayloadAction } from '@reduxjs/toolkit'
import { AuthState, FrontendUserData } from 'types'

export const updateUserProfile = (
  state: AuthState,
  action: PayloadAction<Partial<FrontendUserData>>
) => {
  if (state.user) {
    state.user = { ...state.user, ...action.payload }
  }
}
