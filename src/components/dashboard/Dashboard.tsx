import { useState, useCallback, memo } from 'react'
import {
  Box,
  Typography,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'

import { ProfileEditor } from '../profile'
import { CustomAccountWidget } from './CustomAccountWidget'
import { DashboardToolbarActions } from './DashboardToolbarActions'
import './Dashboard.css'

import MusicNoteIcon from '@mui/icons-material/MusicNote'
import TuneIcon from '@mui/icons-material/Tune'
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary'
import AudiotrackIcon from '@mui/icons-material/Audiotrack'
import PersonIcon from '@mui/icons-material/Person'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import PeopleIcon from '@mui/icons-material/People'

const NAVIGATION = [
  {
    segment: 'routines',
    title: 'Practice Routines',
    icon: <FitnessCenterIcon />
  },
  {
    segment: 'fretboard',
    title: 'Fretboard',
    icon: <MusicNoteIcon />
  },
  {
    segment: 'fretboard-manual',
    title: 'Fretboard Manual',
    icon: <TuneIcon />
  },
  {
    segment: 'videos',
    title: 'Videos',
    icon: <VideoLibraryIcon />
  },
  {
    segment: 'audio',
    title: 'Audio',
    icon: <AudiotrackIcon />
  },
  {
    segment: 'meetings',
    title: 'Meetings',
    icon: <VideoLibraryIcon />
  },
  {
    segment: 'friends',
    title: 'Friends',
    icon: <PeopleIcon />
  },
  {
    segment: 'profile',
    title: 'Profile',
    icon: <PersonIcon />
  }
]

export interface DashboardProps {
  children?: React.ReactNode
  location: { pathname: string }
  isMobile: boolean
  userWithAvatar: any
  currentProfile: any
  navigate: (path: string) => void
  onProfileEdit: () => void
  onSignOut: () => Promise<void>
  onProfileSave: (profile: any) => Promise<void>
}

export const Dashboard = memo<DashboardProps>(
  ({
    children,
    location,
    isMobile,
    userWithAvatar,
    currentProfile,
    navigate,
    onProfileEdit,
    onSignOut,
    onProfileSave
  }) => {
  const [isProfileEditorOpen, setIsProfileEditorOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(!isMobile)

  // Stable callback for opening profile editor
  const handleOpenProfileEditor = useCallback(() => {
    setIsProfileEditorOpen(true)
      onProfileEdit()
    }, [onProfileEdit])

  // Stable callback for closing profile editor
  const handleCloseProfileEditor = useCallback(() => {
    setIsProfileEditorOpen(false)
  }, [])

  const handleDrawerToggle = useCallback(() => {
    setDrawerOpen(!drawerOpen)
  }, [drawerOpen])

  const handleNavigation = useCallback(
    (segment: string) => {
      navigate(`/${segment}`)
      if (isMobile) {
        setDrawerOpen(false)
      }
    },
    [navigate, isMobile]
  )

  const drawerWidth = 220

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant='h6' component='div' sx={{ fontWeight: 600 }}>
          FretStop
        </Typography>
      </Toolbar>
      <List>
        {NAVIGATION.map(item => (
          <ListItem key={item.segment} disablePadding>
            <ListItemButton
              selected={location.pathname.startsWith(`/${item.segment}`)}
              onClick={() => handleNavigation(item.segment)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.title} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position='fixed'
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` }
        }}
      >
        <Toolbar>
          <IconButton
            color='inherit'
            edge='start'
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 3
              }}
          >
            {/* Breadcrumbs */}
            <DashboardToolbarActions
              location={location}
              navigate={navigate}
              showOnlyBreadcrumbs
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {/* Page-specific actions */}
            <DashboardToolbarActions
              location={location}
              navigate={navigate}
              showOnlyActions
            />

            {/* User account */}
            <CustomAccountWidget
              user={userWithAvatar}
              onProfileEdit={handleOpenProfileEditor}
                onSignOut={onSignOut}
            />
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component='nav'
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={drawerOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true // Better open performance on mobile.
          }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth
            }
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component='main'
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` }
        }}
      >
        <Toolbar />
        {children}
      </Box>

      <ProfileEditor
        open={isProfileEditorOpen}
        onClose={handleCloseProfileEditor}
          onSave={onProfileSave}
        currentProfile={currentProfile}
      />
    </Box>
  )
  }
)
