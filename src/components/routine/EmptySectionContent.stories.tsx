import type { Meta, StoryObj } from '@storybook/react'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { EmptySectionContent } from './EmptySectionContent'
import { ResourceTypeName, VideoConfig, AudioConfig } from '@fretstop/types'

const meta: Meta<typeof EmptySectionContent> = {
  title: 'Components/Routine/EmptySectionContent',
  component: EmptySectionContent,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A pure component for displaying video and audio content selection. Use EmptySectionContentRedux for Redux-connected version.'
      }
    }
  },
  decorators: [
    Story => (
      <ThemeProvider theme={defaultTheme}>
        <Story />
      </ThemeProvider>
    )
  ]
}

export default meta
type Story = StoryObj<typeof EmptySectionContent>

// Mock video data
const mockVideos = [
  {
    id: 1,
    name: 'Guitar Lesson 1',
    description: 'Learn basic chords and strumming patterns',
    resourceType: ResourceTypeName.VIDEO,
    tags: ['beginner', 'chords'],
    config: {
      type: ResourceTypeName.VIDEO,
      thumbnailUrl: 'https://via.placeholder.com/300x140/1976d2/ffffff?text=Guitar+Lesson+1',
      videoUrl: 'https://example.com/video1.mp4'
    } as VideoConfig,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 2,
    name: 'Advanced Techniques',
    description: 'Master fingerpicking and advanced techniques',
    resourceType: ResourceTypeName.VIDEO,
    tags: ['advanced', 'fingerpicking', 'technique'],
    config: {
      type: ResourceTypeName.VIDEO,
      thumbnailUrl: 'https://via.placeholder.com/300x140/388e3c/ffffff?text=Advanced+Lesson',
      videoUrl: 'https://example.com/video2.mp4'
    } as VideoConfig,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 3,
    name: 'Blues Scale Practice',
    description: 'Practice the minor blues scale in all positions',
    resourceType: ResourceTypeName.VIDEO,
    tags: ['blues', 'scales'],
    config: {
      type: ResourceTypeName.VIDEO,
      thumbnailUrl: 'https://via.placeholder.com/300x140/d32f2f/ffffff?text=Blues+Scale',
      videoUrl: 'https://example.com/video3.mp4'
    } as VideoConfig,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

// Mock audio data
const mockAudio = [
  {
    id: 1,
    name: 'Backing Track - Blues in A',
    description: 'A minor blues backing track at 120 BPM',
    resourceType: ResourceTypeName.AUDIO,
    tags: ['blues', 'backing-track'],
    config: {
      type: ResourceTypeName.AUDIO,
      audioUrl: 'https://example.com/audio1.mp3',
      duration: 180
    } as AudioConfig,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 2,
    name: 'Jazz Chord Progression',
    description: 'ii-V-I progression in C major',
    resourceType: ResourceTypeName.AUDIO,
    tags: ['jazz', 'chords'],
    config: {
      type: ResourceTypeName.AUDIO,
      audioUrl: 'https://example.com/audio2.mp3',
      duration: 240
    } as AudioConfig,
    userId: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

export const WithVideosAndAudio: Story = {
  args: {
    videos: mockVideos,
    videosLoading: false,
    videosError: null,
    audioResources: mockAudio,
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const LoadingVideos: Story = {
  args: {
    videos: null,
    videosLoading: true,
    videosError: null,
    audioResources: mockAudio,
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const LoadingAudio: Story = {
  args: {
    videos: mockVideos,
    videosLoading: false,
    videosError: null,
    audioResources: null,
    audioLoading: true,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const VideoError: Story = {
  args: {
    videos: null,
    videosLoading: false,
    videosError: 'Failed to load videos from server',
    audioResources: mockAudio,
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const AudioError: Story = {
  args: {
    videos: mockVideos,
    videosLoading: false,
    videosError: null,
    audioResources: null,
    audioLoading: false,
    audioError: 'Failed to load audio resources',
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const NoContent: Story = {
  args: {
    videos: [],
    videosLoading: false,
    videosError: null,
    audioResources: [],
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const NoVideos: Story = {
  args: {
    videos: [],
    videosLoading: false,
    videosError: null,
    audioResources: mockAudio,
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}

export const NoAudio: Story = {
  args: {
    videos: mockVideos,
    videosLoading: false,
    videosError: null,
    audioResources: [],
    audioLoading: false,
    audioError: null,
    onVideoSelect: (video) => console.log('Video selected:', video),
    onAudioSelect: (audio) => console.log('Audio selected:', audio)
  }
}
