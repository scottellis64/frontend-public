# useAuthentication Hook - Singleton Pattern

## Overview

The `useAuthentication` hook has been refactored to implement a singleton pattern that prevents
multiple instances from loading the same profile data. This solves the issue where multiple
components using the hook would each trigger their own profile loading requests.

## How It Works

### Singleton Manager Pattern

The hook uses a module-level singleton reference (`profileLoadingRef`) to ensure only one instance
becomes the "manager" responsible for loading profile data:

```typescript
const profileLoadingRef = {
  isManager: false,
  profileLoaded: false,
  avatarLoaded: false,
}
```

### Manager vs Consumer Instances

- **Manager Instance**: The first hook instance that detects an authenticated user becomes the
  manager and is responsible for loading profile data
- **Consumer Instances**: All other instances simply consume the profile data from Redux state
  without triggering additional API calls

### Redux State Integration

Profile data is now centralized in Redux state with the following new fields:

- `profileLoading`: Boolean indicating if profile data is being loaded
- `profileLoaded`: Boolean indicating if profile data has been successfully loaded
- `avatarUrl`: The user's avatar URL stored in Redux state

## Usage

The hook API remains the same, but now includes additional properties:

```typescript
const {
  isAuthenticated,
  loading,
  error,
  user,
  profileImage, // Now comes from Redux state (avatarUrl)
  profileLoading, // New: indicates if profile is being loaded
  profileLoaded, // New: indicates if profile has been loaded
  isManager, // New: indicates if this instance is the manager (for debugging)
  // ... other properties
} = useAuthentication()
```

## Benefits

1. **Eliminates Duplicate API Calls**: Only one instance loads profile data, preventing multiple
   simultaneous requests
2. **Centralized State Management**: All profile data is stored in Redux state
3. **Automatic Profile Loading**: Profile data is automatically loaded after sign-in and auth state
   checks
4. **Consistent Data**: All components see the same profile data from Redux state
5. **Better Performance**: Reduces unnecessary API calls and improves app performance

## Implementation Details

### Profile Loading Flow

1. User authenticates (sign-in or auth check)
2. First hook instance becomes the manager
3. Manager loads profile and avatar data in parallel
4. Data is stored in Redux state
5. All hook instances consume data from Redux state

### Automatic Profile Loading

Profile data is automatically loaded in these scenarios:

- After successful sign-in
- During initial auth state check (for existing sessions)
- When the manager instance detects an authenticated user

### Profile Updates

When profile data is updated via `handleUpdateProfile`:

1. Changes are sent to the API
2. Redux state is updated with the changes
3. Avatar is reloaded if it was changed
4. All components automatically see the updated data

## Testing

The singleton pattern is tested to ensure:

- Only one instance becomes the manager
- Manager state is properly reset on sign-out
- Profile data is correctly provided from Redux state

## Future Extensions

This pattern can be applied to other hooks that need to manage global state and prevent duplicate
API calls. The key elements are:

1. Module-level singleton reference
2. Manager/consumer instance distinction
3. Redux state integration
4. Automatic cleanup on state changes
