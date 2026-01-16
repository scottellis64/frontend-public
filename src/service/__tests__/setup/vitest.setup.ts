import 'reflect-metadata'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'
import { container } from 'tsyringe'

// Clear container after each test
afterEach(() => {
  container.clearInstances()
  cleanup()
})

// Mock console.error to not pollute test output
const originalError = console.error
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render is no longer supported') ||
        args[0].includes('Warning: React.createFactory()') ||
        args[0].includes(
          'Warning: React has detected a change in the order of Hooks'
        ))
    ) {
      return
    }
    originalError.call(console, ...args)
  }
})

afterAll(() => {
  console.error = originalError
})
