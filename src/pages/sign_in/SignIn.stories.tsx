import type { Meta, StoryObj } from '@storybook/react'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { store } from 'store/store'
import { SignIn } from './SignIn'

const meta: Meta<typeof SignIn> = {
  title: 'Components/Auth/SignIn',
  component: SignIn,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Sign in component with AWS Amplify integration and sign up option.'
      }
    }
  },
  decorators: [
    Story => (
      <Provider store={store}>
        <ThemeProvider theme={defaultTheme}>
          <BrowserRouter>
            <Story />
          </BrowserRouter>
        </ThemeProvider>
      </Provider>
    )
  ]
}

export default meta
type Story = StoryObj<typeof SignIn>

export const Default: Story = {
  args: {}
}

export const WithError: Story = {
  args: {},
  parameters: {
    mockData: [
      {
        url: '/api/auth/signin',
        method: 'POST',
        status: 400,
        response: {
          message: 'Invalid username or password'
        }
      }
    ]
  }
}

export const Loading: Story = {
  args: {},
  parameters: {
    mockData: [
      {
        url: '/api/auth/signin',
        method: 'POST',
        status: 200,
        delay: 2000,
        response: {
          user: {
            username: 'testuser',
            email: 'test@example.com'
          }
        }
      }
    ]
  }
}
