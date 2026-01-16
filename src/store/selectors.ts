import { createSelector } from '@reduxjs/toolkit'
import { RootState } from './store'

// Auth selectors
export const selectAuthState = (state: RootState) => state.auth
export const selectUser = (state: RootState) => state.auth.user

// Audio selectors
export const selectAudioState = (state: RootState) => state.audio
export const selectAudioResources = (state: RootState) => state.audio.resources
export const selectAudioPlayback = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]
export const selectAudioTracks = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]?.tracks || {}
export const selectAudioRegions = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]?.regions || {}
export const selectIsAudioPlaying = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]?.isPlaying || false
export const selectAudioCurrentTime = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]?.currentTime || 0
export const selectAudioDuration = (state: RootState, audioId: string) =>
  state.audio.playback[audioId]?.duration || 0
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated
export const selectAuthLoading = (state: RootState) => state.auth.loading
export const selectPasswordResetRequired = (state: RootState) =>
  state.auth.passwordResetRequired
export const selectAvatarUrl = (state: RootState) =>
  state.auth.user?.avatarUrl || null
export const selectProfileLoaded = (state: RootState) =>
  state.auth.profileLoaded
export const selectProfileLoading = (state: RootState) =>
  state.auth.profileLoading

// Memoized selectors for complex computations
export const selectUserWithAvatar = selectUser

export const selectUserDisplayName = createSelector([selectUser], user => {
  return (
    user?.userName || user?.firstName || user?.email?.split('@')[0] || 'User'
  )
})

export const selectSession = createSelector([selectUser], user => {
  return user
    ? {
        user: {
          id: user.sub || undefined,
          name: user.username,
          email: user.email,
          image: user.avatarUrl || null
        }
      }
    : undefined
})

export const selectCurrentProfile = createSelector([selectUser], user => ({
  userName: user?.userName || '',
  email: user?.email || '',
  firstName: user?.firstName || '',
  middleName: user?.middleName || '',
  lastName: user?.lastName || '',
  middleNamePreferred: user?.middleNamePreferred || false,
  phone: user?.phone || '',
  address: user?.address || '',
  city: user?.city || '',
  state: user?.state || '',
  zip: user?.zip || '',
  country: user?.country || '',
  avatarUrl: user?.avatarUrl
}))

// Guitar selectors
export const selectGuitarState = (state: RootState) => state.guitar
export const selectGuitarInstances = (state: RootState) =>
  state.guitar.instances
export const selectIsDarkMode = (state: RootState) => state.guitar.isDarkMode

export const selectGuitarInstance = createSelector(
  [
    selectGuitarInstances,
    (_state: RootState, instanceId: string) => instanceId
  ],
  (instances, instanceId) => instances[instanceId]
)

// Routine selectors
export const selectRoutineState = (state: RootState) => state.routine
export const selectRoutines = (state: RootState) => state.routine.routineList
export const selectRoutineLoading = (state: RootState) => state.routine.loading
export const selectEditingRoutineId = (state: RootState) =>
  state.routine.editingRoutineId

export const selectRoutineById = createSelector(
  [selectRoutines, (_state: RootState, routineId: number) => routineId],
  (routines, routineId) => routines.find(routine => routine.id === routineId)
)
