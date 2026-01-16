import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTheme, useMediaQuery } from '@mui/material'
import { useAuthentication } from 'hooks'
import { selectUserWithAvatar, selectCurrentProfile } from 'store/selectors'
import { Dashboard } from './Dashboard'

interface DashboardReduxProps {
  children?: React.ReactNode
}

export function DashboardRedux({ children }: DashboardReduxProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  // Use memoized selectors for better performance
  const userWithAvatar = useSelector(selectUserWithAvatar)
  const currentProfile = useSelector(selectCurrentProfile)

  // Only get what we need from useAuthentication hook
  const { handleSignOut, handleProfileSave } = useAuthentication()

  const handleProfileEdit = useCallback(() => {
    // This is called when the profile editor is opened
    // Can be used for any side effects if needed
  }, [])

  return (
    <Dashboard
      location={location}
      isMobile={isMobile}
      userWithAvatar={userWithAvatar}
      currentProfile={currentProfile}
      navigate={navigate}
      onProfileEdit={handleProfileEdit}
      onSignOut={handleSignOut}
      onProfileSave={handleProfileSave}
    >
      {children}
    </Dashboard>
  )
}
