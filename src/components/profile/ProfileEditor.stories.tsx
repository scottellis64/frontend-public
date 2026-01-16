import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { store } from 'store/store'
import { ProfileEditor } from './ProfileEditor'
import { ProfileEditData } from 'types'

const meta: Meta<typeof ProfileEditor> = {
  title: 'Components/Profile/ProfileEditor',
  component: ProfileEditor,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A comprehensive profile editor dialog that allows users to update their personal information, address details, and avatar. Features form validation, change tracking, and integration with the avatar selector.'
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
    onSave: {
      action: 'saved',
      description: 'Callback when profile changes are saved'
    },
    currentProfile: {
      control: 'object',
      description: 'Current profile data to populate the form'
    }
  },
  tags: ['autodocs']
}

export default meta
type Story = StoryObj<typeof ProfileEditor>

// Sample profile data for different scenarios
const sampleProfile: ProfileEditData = {
  userName: 'johndoe',
  email: 'john.doe@example.com',
  firstName: 'John',
  middleName: 'Michael',
  lastName: 'Doe',
  middleNamePreferred: false,
  phone: '+1 (555) 123-4567',
  address: '123 Main Street',
  city: 'Anytown',
  state: 'CA',
  zip: '90210',
  country: 'USA',
  avatar: null
}

const profileWithAvatar: ProfileEditData = {
  ...sampleProfile,
  avatar: JSON.stringify({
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

const minimalProfile: ProfileEditData = {
  userName: 'newuser',
  email: 'newuser@example.com',
  firstName: '',
  middleName: '',
  lastName: '',
  middleNamePreferred: false,
  phone: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  country: '',
  avatar: null
}

export const Default: Story = {
  args: {
    open: true,
    currentProfile: sampleProfile
  }
}

export const WithAvatar: Story = {
  args: {
    open: true,
    currentProfile: profileWithAvatar
  }
}

export const MinimalProfile: Story = {
  args: {
    open: true,
    currentProfile: minimalProfile
  }
}

export const Closed: Story = {
  args: {
    open: false,
    currentProfile: sampleProfile
  }
}

export const WithChanges: Story = {
  args: {
    open: true,
    currentProfile: sampleProfile
  },
  parameters: {
    docs: {
      description: {
        story:
          'This story shows the ProfileEditor with some pre-filled changes to demonstrate the change tracking functionality.'
      }
    }
  }
}

export const Loading: Story = {
  args: {
    open: true,
    currentProfile: sampleProfile
  },
  parameters: {
    mockData: [
      {
        url: '/api/users/profile',
        method: 'PUT',
        status: 200,
        delay: 2000,
        response: {
          message: 'Profile updated successfully'
        }
      }
    ]
  }
}

export const WithError: Story = {
  args: {
    open: true,
    currentProfile: sampleProfile
  },
  parameters: {
    mockData: [
      {
        url: '/api/users/profile',
        method: 'PUT',
        status: 400,
        response: {
          message: 'Username already exists'
        }
      }
    ]
  }
}
