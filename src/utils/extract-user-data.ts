import { FrontendUserData } from '../types/user-manifest-types'

// Helper function to extract complete user data from Cognito token
export const extractUserData = (cognitoUser: any): FrontendUserData => {
  const attributes =
    cognitoUser.signInUserSession?.idToken?.payload ||
    cognitoUser.attributes ||
    {}

  // Extract basic Cognito fields
  const username = cognitoUser.username
  const email = attributes.email
  const sub = attributes.sub

  // CRITICAL FIX: Extract avatar data from the correct attribute
  try {
    // Avatar is stored in custom:avatar attribute as a JSON string
    const avatarAttribute = attributes['custom:avatar']
    if (avatarAttribute) {
      // Keep avatar as string - don't parse it here
      // The backend expects it as a string, and the frontend components
      // will parse it when needed
      // avatarData = avatarAttribute // TODO: Use this when implementing avatar functionality
    }
  } catch (error) {
    console.warn(
      'Failed to extract avatar data from custom:avatar attribute:',
      error
    )
  }

  // Try to extract profile data from the custom:profile claim
  let profileData = null

  try {
    const profileClaim = attributes['custom:profile']
    if (profileClaim) {
      profileData = JSON.parse(profileClaim)
    }
  } catch (error) {
    console.warn('Failed to parse profile data from token:', error)
  }

  // Create fallback display name for cases without profile data
  let fallbackUserName = username
  let fallbackFirstName = ''
  let fallbackLastName = ''

  if (!profileData) {
    // Check if username looks like an ID (contains UUID-like patterns or is very long)
    const looksLikeId =
      username.length > 30 ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        username
      ) ||
      /^[0-9a-f]{20,}$/i.test(username)

    if (looksLikeId) {
      // Username looks like an ID, try to use email prefix instead
      if (email && email !== username) {
        const emailPrefix = email.split('@')[0]
        if (emailPrefix && emailPrefix.length > 0) {
          fallbackUserName = emailPrefix
          fallbackFirstName = emailPrefix
        }
      }

      // If no email or email prefix doesn't look good, use generic fallback
      if (!fallbackFirstName) {
        fallbackUserName = 'User'
        fallbackFirstName = 'User'
      }
    } else {
      // Username doesn't look like an ID, use it as fallback
      fallbackFirstName = username

      // If username contains spaces, split into first and last name
      if (username.includes(' ')) {
        const nameParts = username.split(' ')
        fallbackFirstName = nameParts[0]
        fallbackLastName = nameParts.slice(1).join(' ')
        fallbackUserName = username
      } else {
        // Single word username, use it as display name
        fallbackUserName = username
      }
    }
  }

  // Create a single, complete user object with camelCase fields
  const userData: FrontendUserData = {
    // Cognito fields
    username, // This is the Cognito username (usually email)
    email,
    sub,

    // Database fields (camelCase) - use profile data if available, otherwise use fallbacks
    id: profileData?.id || undefined,
    awsId: profileData?.awsId || undefined,
    userName: profileData?.userName || fallbackUserName,
    firstName: profileData?.firstName || fallbackFirstName,
    lastName: profileData?.lastName || fallbackLastName,
    middleName: profileData?.middleName || undefined,
    middleNamePreferred: profileData?.middleNamePreferred || false,
    phone: profileData?.phone || undefined,
    address: profileData?.address || undefined,
    city: profileData?.city || undefined,
    state: profileData?.state || undefined,
    zip: profileData?.zip || undefined,
    country: profileData?.country || undefined,
    active: profileData?.active || true,
    createdAt: profileData?.createdAt || undefined,
    updatedAt: profileData?.updatedAt || undefined,

    // Avatar URL from profile data (computed by backend)
    avatarUrl: profileData?.avatarUrl || undefined
  }

  return userData
}
