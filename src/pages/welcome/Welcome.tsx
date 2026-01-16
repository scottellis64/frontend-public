import {
  Box,
  Typography,
  useTheme,
  alpha,
  Stack,
  Container,
  Button
} from '@mui/material'
import { FeatureCard } from './FeatureCard'
import { useNavigate } from 'react-router-dom'
import BookIcon from '@mui/icons-material/Book'
import MusicNoteIcon from '@mui/icons-material/MusicNote'
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary'
import SpeedIcon from '@mui/icons-material/Speed'
import NoteIcon from '@mui/icons-material/Note'
import TuneIcon from '@mui/icons-material/Tune'

export const Welcome = () => {
  const theme = useTheme()
  const navigate = useNavigate()

  return (
    <Container maxWidth='lg'>
      <Stack spacing={6} sx={{ py: 6 }}>
        {/* Hero Section */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography
            variant='h2'
            component='h1'
            gutterBottom
            sx={{
              fontWeight: 'bold',
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              textFillColor: 'transparent',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Welcome to FretStop
          </Typography>
          <Typography
            variant='h5'
            color='text.secondary'
            sx={{ maxWidth: '800px', mx: 'auto', mb: 4 }}
          >
            Your all-in-one guitar practice companion. Organize your practice
            routine, learn scales, and master techniques with our powerful
            tools.
          </Typography>
          <Button
            variant='contained'
            size='large'
            onClick={() => navigate('/signin')}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              fontSize: '1.1rem'
            }}
          >
            Sign In
          </Button>
        </Box>

        {/* Features Section */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 4,
            '& > *': {
              flex: '1 1 300px',
              minWidth: '300px',
              maxWidth: '100%'
            }
          }}
        >
          <FeatureCard
            icon={<BookIcon sx={{ fontSize: 32 }} />}
            title='Practice Routines'
            description='Create and organize your practice materials with custom routines and structured practice sessions. Build your own system that works for you.'
          />
          <FeatureCard
            icon={<MusicNoteIcon sx={{ fontSize: 32 }} />}
            title='Interactive Fretboard'
            description='Visualize scales and patterns on an interactive fretboard. Add fretboard widgets to your notes for quick reference.'
          />
          <FeatureCard
            icon={<VideoLibraryIcon sx={{ fontSize: 32 }} />}
            title='Video Integration'
            description='Attach videos from social media to your notes. Extract audio and create focused practice loops.'
          />
          <FeatureCard
            icon={<SpeedIcon sx={{ fontSize: 32 }} />}
            title='Smart Audio Tools'
            description='Loop sections (A-B repeat) and slow down audio without changing pitch. Perfect for learning complex passages.'
          />
          <FeatureCard
            icon={<NoteIcon sx={{ fontSize: 32 }} />}
            title='Custom Notes'
            description='Add your own notes, diagrams, and practice tips. Mix and match different content types to create the perfect practice resource.'
          />
          <FeatureCard
            icon={<TuneIcon sx={{ fontSize: 32 }} />}
            title='Practice Tools'
            description='Access a variety of tools to enhance your practice routine, from scale visualization to video playback controls.'
          />
        </Box>

        {/* Call to Action */}
        <Box
          sx={{
            textAlign: 'center',
            mt: 4,
            p: 4,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.1)
          }}
        >
          <Typography variant='h5' gutterBottom>
            Ready to Transform Your Practice?
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ mb: 3 }}>
            Start organizing your practice routine today. No account required to
            begin.
          </Typography>
          <Stack direction='row' spacing={2} justifyContent='center'>
            <Button
              variant='contained'
              size='large'
              onClick={() => navigate('/fretboard')}
            >
              Explore Tools
            </Button>
            <Button
              variant='outlined'
              size='large'
              onClick={() => navigate('/videos')}
            >
              Browse Videos
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Container>
  )
}
