// Critical: Polyfill Symbol.observable IMMEDIATELY to prevent Redux/DevTools mismatch
import 'reflect-metadata'

// Ensure Symbol.observable is properly defined before any Redux imports
if (typeof Symbol !== 'undefined') {
  if (!Symbol.observable) {
    // Use Symbol.for to create a global symbol that matches Redux DevTools expectations
    ;(Symbol as any).observable = Symbol.for('observable')
  }

  // Force override to ensure consistency with Redux DevTools
  Object.defineProperty(Symbol, 'observable', {
    value: Symbol.for('observable'),
    writable: false,
    configurable: false,
    enumerable: false
  })
}

import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'
import { Provider } from 'react-redux'
import { store } from './store/store'
import config from './config'
import { Amplify } from 'aws-amplify'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Create a client
const queryClient = new QueryClient()

// Validate Cognito configuration before configuring Amplify
const validateCognitoConfig = () => {
  // Log environment variables for debugging (only in development)
  if (import.meta.env.DEV) {
    console.log('Environment variables:', {
      VITE_REGION: import.meta.env.VITE_REGION,
      VITE_USER_POOL_ID: import.meta.env.VITE_USER_POOL_ID,
      VITE_IDENTITY_POOL_ID: import.meta.env.VITE_IDENTITY_POOL_ID,
      VITE_USER_POOL_CLIENT_ID: import.meta.env.VITE_USER_POOL_CLIENT_ID
    })
  }

  const requiredConfigs = {
    region: config.cognito.REGION,
    userPoolId: config.cognito.USER_POOL_ID,
    identityPoolId: config.cognito.IDENTITY_POOL_ID,
    userPoolWebClientId: config.cognito.APP_CLIENT_ID
  }

  const missingConfigs = Object.entries(requiredConfigs)
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (missingConfigs.length > 0) {
    console.error('Missing required Cognito configuration:', missingConfigs)
    console.log('Available config:', config.cognito)
    throw new Error(
      `Missing required Cognito configuration: ${missingConfigs.join(', ')}`
    )
  }

  // Validate UserPoolId format (should be region_poolid)
  const userPoolId = config.cognito.USER_POOL_ID
  if (userPoolId && !userPoolId.includes('_')) {
    console.error(
      'Invalid UserPoolId format. Expected format: region_poolid, got:',
      userPoolId
    )
    throw new Error('Invalid UserPoolId format. Expected format: region_poolid')
  }

  return requiredConfigs
}

try {
  const cognitoConfig = validateCognitoConfig()

  Amplify.configure({
    Auth: {
      mandatorySignIn: true,
      region: cognitoConfig.region,
      userPoolId: cognitoConfig.userPoolId,
      identityPoolId: cognitoConfig.identityPoolId,
      userPoolWebClientId: cognitoConfig.userPoolWebClientId
    },
    Storage: {
      region: config.s3.REGION,
      bucket: config.s3.MEDIA_BUCKET,
      identityPoolId: config.cognito.IDENTITY_POOL_ID
    },
    API: {
      endpoints: [
        {
          name: 'fretstop',
          endpoint: config.apiGateway.URL,
          region: config.apiGateway.REGION
        }
      ]
    }
  })
} catch (error) {
  console.error('Failed to configure Amplify:', error)
  // Continue without Amplify configuration for development
  console.warn('Continuing without Amplify configuration')
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)

root.render(
  // <React.StrictMode>
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <App />
    </Provider>
  </QueryClientProvider>
  // </React.StrictMode>
)
