import { useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  AppDispatch,
  RootState,
  confirmSignUp,
  signIn,
  signUp,
  signOutUser,
  completePasswordReset,
  updateUserProfile,
  selectUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAvatarUrl,
  selectProfileLoaded,
  selectProfileLoading,
  selectSession,
  selectUserWithAvatar,
  selectPasswordResetRequired
} from 'store'

import { API } from 'aws-amplify'
import { FrontendUserData } from 'src/types'
import { UserManifest, UserUpdateManifest } from '@fretstop/types'

export const useAuthentication = () => {
  // Use memoized selectors to prevent unnecessary re-renders
  const user = useSelector(selectUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const loading = useSelector(selectAuthLoading)
  const avatarUrl = useSelector(selectAvatarUrl)
  const profileLoaded = useSelector(selectProfileLoaded)
  const profileLoading = useSelector(selectProfileLoading)
  const session = useSelector(selectSession)
  const userWithAvatar = useSelector(selectUserWithAvatar)
  const passwordResetRequired = useSelector(selectPasswordResetRequired)

  // Error state still needs to be selected directly since it's not used in selectors
  const error = useSelector((state: RootState) => state.auth.error)
  const needsConfirmation = useSelector(
    (state: RootState) => state.auth.needsConfirmation
  )

  const dispatch = useDispatch<AppDispatch>()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [confirmationCode, setConfirmationCode] = useState('')

  // Profile image from Redux state - no memoization needed since it's already from a selector
  const profileImage = avatarUrl

  // Stable callback functions
  const signInUser = useCallback(
    async (username: string, password: string) => {
      try {
        await dispatch(signIn({ username, password }))
      } catch (error) {
        console.error('Sign in failed:', error)
        throw error
      }
    },
    [dispatch]
  )

  const signUpUser = useCallback(
    async (
      username: string,
      password: string,
      email: string,
      avatar?: string | null
    ) => {
      try {
        await dispatch(signUp({ username, password, email, avatar }))
      } catch (error) {
        console.error('Sign up failed:', error)
        throw error
      }
    },
    [dispatch]
  )

  const confirmSignUpUser = useCallback(
    async (username: string, code: string, password?: string) => {
      try {
        await dispatch(confirmSignUp({ username, code, password }))
      } catch (error) {
        console.error('Confirmation failed:', error)
        throw error
      }
    },
    [dispatch]
  )

  const completePasswordResetUser = useCallback(
    async (
      username: string,
      newPassword: string,
      confirmationCode?: string
    ) => {
      try {
        await dispatch(
          completePasswordReset({ username, newPassword, confirmationCode })
        )
      } catch (error) {
        console.error('Password reset completion failed:', error)
        throw error
      }
    },
    [dispatch]
  )

  const handleSignOut = useCallback(async () => {
    await dispatch(signOutUser())
  }, [dispatch])

  const handleUpdateProfile = useCallback(
    async (userData: FrontendUserData) => {
      if (!isAuthenticated || !user?.sub) {
        throw new Error('User not authenticated')
      }

      try {
        // Update the profile data via API
        await API.put('fretstop', '/api/users/update-profile', {
          body: userData
        })

        // Update the Redux state with the changed data
        dispatch(updateUserProfile(userData))

        // Note: No need to reload profile since avatar updates will be handled
        // by the pre-token generation trigger on next sign-in
      } catch (error) {
        console.error('Failed to update profile:', error)
        throw error
      }
    },
    [isAuthenticated, user?.sub, dispatch]
  )

  const handleProfileSave = useCallback(
    async (changedData: Partial<UserUpdateManifest>) => {
      // Convert ProfileData to UserData format, filtering out null values
      const userData = {} as Partial<UserManifest>
      Object.keys(changedData).forEach(key => {
        const value = (changedData as any)[key]
        if (value !== null && value !== undefined) {
          ;(userData as any)[key] = value
        }
      })

      await handleUpdateProfile(userData as FrontendUserData)
    },
    [handleUpdateProfile]
  )

  return {
    // Auth state
    isAuthenticated,
    loading,
    error,
    user,
    needsConfirmation,
    passwordResetRequired,
    profileLoading,
    profileLoaded,

    // Stable references from selectors
    session,
    profileImage,
    userWithAvatar,

    // Form state
    username,
    setUsername,
    password,
    setPassword,
    email,
    setEmail,
    confirmationCode,
    setConfirmationCode,

    // Stable callback functions
    signInUser,
    signUpUser,
    confirmSignUpUser,
    completePasswordResetUser,
    handleSignOut,
    handleUpdateProfile,
    handleProfileSave
  }
}
