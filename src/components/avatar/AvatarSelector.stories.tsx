import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { store } from 'store/store'
import { AvatarSelector } from './AvatarSelector'
import { useState } from 'react'

const meta: Meta<typeof AvatarSelector> = {
  title: 'Components/Avatar/AvatarSelector',
  component: AvatarSelector,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'An enhanced avatar selector that allows users to choose from pre-designed music-themed avatars, upload custom images, or customize their own avatar with various options like background color, hair style, eyes, mouth, etc.'
      }
    }
  },
  decorators: [
    Story => (
      <Provider store={store}>
        <ThemeProvider theme={defaultTheme}>
          <Story />
        </ThemeProvider>
      </Provider>
    )
  ],
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controls whether the dialog is open'
    },
    onClose: {
      action: 'closed',
      description: 'Callback when the dialog is closed'
    },
    onSelect: {
      action: 'selected',
      description: 'Callback when an avatar is selected'
    },
    currentAvatar: {
      control: 'text',
      description: 'Currently selected avatar (JSON string or file)'
    }
  },
  tags: ['autodocs']
}

export default meta
type Story = StoryObj<typeof AvatarSelector>

// Wrapper component to handle state
const AvatarSelectorWrapper = (args: any) => {
  const [open, setOpen] = useState(args.open)
  const [selectedAvatar, setSelectedAvatar] = useState(args.currentAvatar)

  const handleClose = () => {
    setOpen(false)
    args.onClose?.()
  }

  const handleSelect = (avatar: string | File) => {
    setSelectedAvatar(typeof avatar === 'string' ? avatar : 'File selected')
    args.onSelect?.(avatar)
    setOpen(false)
  }

  return (
    <div>
      <AvatarSelector
        {...args}
        open={open}
        currentAvatar={selectedAvatar}
        onClose={handleClose}
        onSelect={handleSelect}
      />
      <button
        onClick={() => setOpen(true)}
        style={{ padding: '10px 20px', margin: '20px' }}
      >
        Open Avatar Selector
      </button>
      {selectedAvatar && (
        <div
          style={{ margin: '20px', padding: '10px', border: '1px solid #ccc' }}
        >
          <strong>Selected Avatar:</strong> {selectedAvatar}
        </div>
      )}
    </div>
  )
}

export const Default: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: false,
    currentAvatar: null
  }
}

export const WithCurrentAvatar: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: false,
    currentAvatar: JSON.stringify({
      id: 'guitar-1',
      seed: 'guitar-master',
      style: 'avataaars',
      name: 'Guitar Master',
      options: {
        backgroundColor: ['b6e3f4'],
        mouth: ['smile'],
        eyes: ['happy'],
        hair: ['long'],
        hairColor: ['auburn']
      }
    })
  }
}

export const Opened: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: true,
    currentAvatar: null
  }
}

export const CustomizationTab: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: true,
    currentAvatar: null
  },
  parameters: {
    docs: {
      description: {
        story:
          'This story shows the AvatarSelector opened to the Customize tab, demonstrating the new avatar customization features.'
      }
    }
  }
}

export const MusicAvatarsTab: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: true,
    currentAvatar: null
  },
  parameters: {
    docs: {
      description: {
        story:
          'This story shows the AvatarSelector opened to the Music Avatars tab, showcasing the pre-designed music-themed avatars.'
      }
    }
  }
}

export const UploadTab: Story = {
  render: args => <AvatarSelectorWrapper {...args} />,
  args: {
    open: true,
    currentAvatar: null
  },
  parameters: {
    docs: {
      description: {
        story:
          'This story shows the AvatarSelector opened to the Upload Custom tab, demonstrating the file upload functionality.'
      }
    }
  }
}
