// Frontend user types based on camelCase Manifest types from @fretstop/db
import { UserManifest, UserUpdateManifest } from '@fretstop/types'

// Extend UserManifest with frontend-specific fields
export interface FrontendUserData extends UserManifest {
  // Cognito-specific fields not in database
  username?: string // Cognito username (usually email)
  sub?: string // Cognito user ID

  // Frontend-specific avatar URL (computed from avatar resources)
  avatarUrl?: string | null
}

// Profile data for editing - extends UserUpdateManifest with frontend-specific fields
export interface ProfileEditData extends UserUpdateManifest {
  // Frontend-specific fields for profile editing
  avatar?: string | null
  resourceTypeId?: number | null
}

// For API requests, import UserCreateManifest directly from '@fretstop/db'
// No re-exports - callers should import directly

export interface UserUpdateRequest extends UserUpdateManifest {
  // Additional fields that might be needed for profile updates
  avatar?: string | null
  resourceTypeId?: number | null
}

// Cognito user data structure
export interface CognitoUser {
  username: string // Cognito username (usually email)
  email?: string
  sub?: string // Cognito user ID
}

// Auth state types
export interface AuthState {
  isAuthenticated: boolean
  user: FrontendUserData | null
  loading: boolean
  error: string | null
  needsConfirmation: boolean
  passwordResetRequired: boolean
  profileLoading: boolean
  profileLoaded: boolean
}
