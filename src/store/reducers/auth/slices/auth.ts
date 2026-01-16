import { ActionReducerMapBuilder, createSlice } from '@reduxjs/toolkit'
import { AuthState } from 'types'

import {
  setAuthState as setAuthStateSlice,
  signOut as signOutSlice,
  updateUserProfile as updateUserProfileSlice,
  resetProfileFlags as resetProfileFlagsSlice
} from '.'
import {
  checkAuthState,
  signIn,
  signUp,
  confirmSignUp,
  signOutUser,
  completePasswordReset,
  addCheckAuthStateCases,
  addSignInCases,
  addSignUpCases,
  addConfirmSignUpCases,
  addSignOutUserCases,
  addCompletePasswordResetCases
} from '../thunks'

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  loading: true,
  error: null,
  needsConfirmation: false,
  passwordResetRequired: false,
  profileLoading: false,
  profileLoaded: false
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthState: setAuthStateSlice,
    signOut: signOutSlice,
    updateUserProfile: updateUserProfileSlice,
    resetProfileFlags: resetProfileFlagsSlice
  },
  extraReducers: (builder: ActionReducerMapBuilder<AuthState>) => {
    addCheckAuthStateCases(builder)
    addSignInCases(builder)
    addSignUpCases(builder)
    addConfirmSignUpCases(builder)
    addSignOutUserCases(builder)
    addCompletePasswordResetCases(builder)
  }
})

export const { setAuthState, signOut, updateUserProfile, resetProfileFlags } =
  authSlice.actions

// Re-export thunks
export { checkAuthState, signIn, signUp, confirmSignUp, signOutUser, completePasswordReset }

export default authSlice.reducer
