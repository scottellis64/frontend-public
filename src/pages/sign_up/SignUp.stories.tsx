import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { store } from 'store/store'
import { SignUp } from './SignUp'

const meta: Meta<typeof SignUp> = {
  title: 'Components/Auth/SignUp',
  component: SignUp,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Sign up component with AWS Amplify integration and email confirmation flow.'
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
  ]
}

export default meta
type Story = StoryObj<typeof SignUp>

export const Default: Story = {
  args: {
    onSuccess: () => console.log('Sign up successful')
  }
}

export const WithError: Story = {
  args: {
    onSuccess: () => console.log('Sign up successful')
  },
  parameters: {
    mockData: [
      {
        url: '/api/auth/signup',
        method: 'POST',
        status: 400,
        response: {
          message: 'Username already exists'
        }
      }
    ]
  }
}

export const Loading: Story = {
  args: {
    onSuccess: () => console.log('Sign up successful')
  },
  parameters: {
    mockData: [
      {
        url: '/api/auth/signup',
        method: 'POST',
        status: 200,
        delay: 2000,
        response: {
          user: {
            username: 'newuser',
            email: 'new@example.com'
          }
        }
      }
    ]
  }
}

export const ConfirmationRequired: Story = {
  args: {
    onSuccess: () => console.log('Sign up successful')
  },
  parameters: {
    mockData: [
      {
        url: '/api/auth/signup',
        method: 'POST',
        status: 200,
        response: {
          user: {
            username: 'newuser',
            email: 'new@example.com',
            needsConfirmation: true
          }
        }
      }
    ]
  }
}

export const ConfirmationError: Story = {
  args: {
    onSuccess: () => console.log('Sign up successful')
  },
  parameters: {
    mockData: [
      {
        url: '/api/auth/confirm',
        method: 'POST',
        status: 400,
        response: {
          message: 'Invalid confirmation code'
        }
      }
    ]
  }
}
