import 'reflect-metadata'
import { Preview } from '@storybook/react'
import { registerServices } from '../src/service/container'
import { withServiceProvider } from './decorators'

// Initialize services with default configuration
registerServices()

const preview: Preview = {
  decorators: [withServiceProvider],
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    }
  }
}

export default preview
