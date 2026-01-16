import type { Meta, StoryObj } from '@storybook/react'
import { Breadcrumb } from './Breadcrumb'
import { FitnessCenter as FitnessCenterIcon } from '@mui/icons-material'

const meta: Meta<typeof Breadcrumb> = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A breadcrumb navigation component that shows the current page hierarchy and allows navigation to parent pages.'
      }
    }
  },
  tags: ['autodocs'],
  argTypes: {
    showHomeIcon: {
      control: 'boolean',
      description: 'Whether to show a home icon for the first breadcrumb item'
    }
  }
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    items: [{ label: 'Practice Routines' }, { label: 'Beginner Scales' }]
  }
}

export const WithNavigation: Story = {
  args: {
    items: [
      {
        label: 'Practice Routines',
        onClick: () => console.log('Navigate to routines')
      },
      {
        label: 'Beginner Scales',
        onClick: () => console.log('Navigate to scales')
      },
      {
        label: 'Major Scale Practice'
      }
    ]
  }
}

export const WithHomeIcon: Story = {
  args: {
    items: [
      {
        label: 'Practice Routines',
        onClick: () => console.log('Navigate to routines')
      },
      {
        label: 'Beginner Scales',
        onClick: () => console.log('Navigate to scales')
      },
      {
        label: 'Major Scale Practice'
      }
    ],
    showHomeIcon: true
  }
}

export const WithIcons: Story = {
  args: {
    items: [
      {
        label: 'Practice Routines',
        onClick: () => console.log('Navigate to routines'),
        icon: <FitnessCenterIcon fontSize='small' />
      },
      {
        label: 'Beginner Scales',
        onClick: () => console.log('Navigate to scales')
      },
      {
        label: 'Major Scale Practice'
      }
    ],
    showHomeIcon: true
  }
}

export const SingleItem: Story = {
  args: {
    items: [{ label: 'Practice Routines' }]
  }
}

export const LongPath: Story = {
  args: {
    items: [
      {
        label: 'Practice Routines',
        onClick: () => console.log('Navigate to routines')
      },
      {
        label: 'Beginner Level',
        onClick: () => console.log('Navigate to beginner')
      },
      {
        label: 'Scales',
        onClick: () => console.log('Navigate to scales')
      },
      {
        label: 'Major Scales',
        onClick: () => console.log('Navigate to major scales')
      },
      {
        label: 'C Major Scale Practice'
      }
    ],
    showHomeIcon: true
  }
}
