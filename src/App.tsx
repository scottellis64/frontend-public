import { useEffect } from 'react'
import {
  CssBaseline,
  ThemeProvider,
  Box,
  CircularProgress,
  Typography
} from '@mui/material'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch, checkAuthState } from 'store'
import { darkTheme, defaultTheme } from 'themes'
import { registerServices } from './service/container'

// Initialize services
registerServices()

import {
  AudioPage,
  VideoPage,
  SignIn,
  PracticeRoutinesPage,
  Welcome,
  ProfilePage,
  MeetingsPage,
  FriendsPage,
  VideoDetailPage
} from 'pages'
import { FretboardInstance, DashboardRedux } from 'components'
import { BrowserRouter } from 'react-router-dom'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom/dist'
import { useAuthentication } from 'hooks'

// Dashboard layout component
const DashboardLayout = () => {
  return (
    <DashboardRedux>
      <Outlet />
    </DashboardRedux>
  )
}

// Authenticated routes component
const AuthenticatedRoutes = () => {
  return (
    <Routes>
      <Route index element={<Navigate to='/routines' replace />} />
      <Route path='routines' element={<PracticeRoutinesPage />} />
      <Route path='routines/:routineId' element={<PracticeRoutinesPage />} />
      <Route
        path='routines/:routineId/section/:sectionId'
        element={<PracticeRoutinesPage />}
      />
      <Route path='fretboard' element={<FretboardInstance />} />
      <Route path='videos' element={<VideoPage />} />
      <Route path='videos/:videoId' element={<VideoDetailPage />} />
      <Route path='audio' element={<AudioPage />} />
      <Route path='audio/:audioId' element={<AudioPage />} />
      <Route path='meetings' element={<MeetingsPage />} />
      <Route path='friends' element={<FriendsPage />} />
      <Route path='profile' element={<ProfilePage />} />
    </Routes>
  )
}

// Loading UI component
const LoadingScreen = ({ message = 'Loading...' }: { message?: string }) => {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        backgroundColor: 'background.default'
      }}
    >
      <CircularProgress size={60} />
      <Typography variant='h6' color='textSecondary'>
        {message}
      </Typography>
    </Box>
  )
}

function App() {
  const dispatch = useDispatch<AppDispatch>()
  const isDarkMode = useSelector((state: RootState) => state.guitar.isDarkMode)
  const theme = isDarkMode ? darkTheme : defaultTheme
  const { isAuthenticated, loading, profileLoading } = useAuthentication()

  useEffect(() => {
    // Check authentication state on app load
    dispatch(checkAuthState())
  }, [dispatch])

  // Show loading while authentication is being checked
  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoadingScreen message='Checking authentication...' />
      </ThemeProvider>
    )
  }

  // Show loading while essential data is being loaded for authenticated users
  if (isAuthenticated && profileLoading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoadingScreen message='Loading your dashboard...' />
      </ThemeProvider>
    )
  }

  if (!isAuthenticated) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter
          {...({
            future: { v7_startTransition: true, v7_relativeSplatPath: true }
          } as any)}
        >
          <Routes>
            <Route path='/signin' element={<SignIn />} />
            <Route path='/*' element={<Welcome />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter
        {...({
          future: { v7_startTransition: true, v7_relativeSplatPath: true }
        } as any)}
      >
        <Routes>
          <Route path='/signin' element={<SignIn />} />
          <Route element={<DashboardLayout />}>
            <Route path='/*' element={<AuthenticatedRoutes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
