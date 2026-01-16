import type { Meta, StoryObj } from '@storybook/react'
import { AlphaTabPlayer } from './AlphaTabPlayer'

const meta: Meta<typeof AlphaTabPlayer> = {
  title: 'Components/AlphaTabPlayer',
  component: AlphaTabPlayer,
  parameters: {
    // Optional parameter to center the component in the Canvas.
    layout: 'centered'
  },
  // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
  tags: ['autodocs'],
  argTypes: {
    scoreFile: {
      control: 'text',
      description: 'URL to the score file (.gp, .musicxml)'
    },
    videoUrl: {
      control: 'text',
      description: 'Optional URL to the video file'
    },
    audioStems: {
      control: 'object',
      description: 'Array of audio stems with labels and URLs'
    }
  }
}

export default meta
type Story = StoryObj<typeof meta>

const commonArgs = {
  scoreFile: 'https://www.alphatab.net/files/canon.gp',
  audioStems: [
    {
      label: 'Guitar 1',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
      label: 'Guitar 2',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    {
      label: 'Bass',
      url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    }
  ]
}

export const VideoAndStems: Story = {
  args: {
    ...commonArgs,
    videoUrl:
      'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
  }
}

export const AudioOnly: Story = {
  args: {
    ...commonArgs
    // videoUrl is intentionally omitted
  }
}
