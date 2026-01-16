import { renderHook, act } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { vi, Mock } from 'vitest'
import { useRoutineEditing } from '../useRoutineEditing'
import { routineReducer } from 'store'

declare global {
  var mockGet: Mock

  var mockPost: Mock

  var mockPut: Mock

  var mockDel: Mock
}

vi.mock('aws-amplify', () => {
  const mockGet = vi.fn()
  const mockPost = vi.fn()
  const mockPut = vi.fn()
  const mockDel = vi.fn()
  globalThis.mockGet = mockGet
  globalThis.mockPost = mockPost
  globalThis.mockPut = mockPut
  globalThis.mockDel = mockDel
  return {
    API: {
      get: mockGet,
      post: mockPost,
      put: mockPut,
      del: mockDel
    },
    Auth: {
      currentAuthenticatedUser: vi.fn(),
      signIn: vi.fn(),
      signOut: vi.fn(),
      signUp: vi.fn(),
      confirmSignUp: vi.fn(),
      forgotPassword: vi.fn(),
      forgotPasswordSubmit: vi.fn()
    }
  }
})

const createTestStore = () => {
  return configureStore({
    reducer: {
      routine: routineReducer
    },
    preloadedState: {
      routine: {
        routines: {
          1: {
            id: 1,
            parentId: null,
            name: 'Test Routine',
            description: 'Test Description',
            resourceType: 'routine' as any,
            config: {
              type: 'routine' as any,
              id: 'test-routine-1'
            } as any,
            tags: [],
            children: [],
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-01T00:00:00Z'
          }
        },
        routineList: [],
        routineContents: {
          1: []
        },
        loading: false,
        error: null,
        editingRoutineId: null,
        editingContents: {}
      }
    }
  })
}

const TestWrapper = ({
  children,
  store
}: {
  children: React.ReactNode
  store: any
}) => <Provider store={store}>{children}</Provider>

describe('useRoutineEditing', () => {
  let store: any

  beforeEach(() => {
    store = createTestStore()
    vi.clearAllMocks()
    globalThis.mockGet.mockResolvedValue({
      id: 1,
      parent_id: null,
      name: 'Test Routine',
      description: 'Test Description',
      resource_type_id: 1,
      s3_key: null,
      config: {
        container: {
          title: '',
          description: ''
        },
        config: {
          type: 'routine',
          title: 'Test Routine',
          description: 'Test Description'
        }
      },
      tags: [],
      children: [],
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    })
  })

  it('should initialize with default state', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    expect(result.current.routine).toBeTruthy()
    expect(result.current.editingContents).toEqual([])
    expect(result.current.isEditing).toBe(false)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.hasUnsavedChanges).toBe(false)
  })

  it('should start editing when startEditing is called', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    act(() => {
      result.current.startEditing()
    })

    expect(result.current.isEditing).toBe(true)
  })

  it('should stop editing when stopEditing is called', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    act(() => {
      result.current.startEditing()
    })
    expect(result.current.isEditing).toBe(true)

    act(() => {
      result.current.stopEditing()
    })
    expect(result.current.isEditing).toBe(false)
  })

  it('should add content to editing state', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    act(() => {
      result.current.startEditing()
    })

    const newContent = {
      id: 1,
      parentId: 1,
      name: 'Test Fretboard',
      description: 'Test description',
      resourceType: 'fretboard' as any,
      config: {
        type: 'fretboard' as any,
        id: 'temp-1'
      } as any,
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
      tags: []
    }

    act(() => {
      result.current.addContent(newContent)
    })

    expect(result.current.editingContents).toHaveLength(1)
    expect(result.current.editingContents[0]).toEqual(newContent)
  })

  it('should remove content from editing state', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    act(() => {
      result.current.startEditing()
    })

    const newContent = {
      id: 1,
      parentId: 1,
      name: 'Test Fretboard',
      description: 'Test description',
      resourceType: 'fretboard' as any,
      config: {
        type: 'fretboard' as any,
        id: 'temp-1'
      } as any,
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
      tags: []
    }

    act(() => {
      result.current.addContent(newContent)
    })
    expect(result.current.editingContents).toHaveLength(1)

    act(() => {
      result.current.removeContent('1')
    })
    expect(result.current.editingContents).toHaveLength(0)
  })

  it('should detect unsaved changes', async () => {
    const { result } = renderHook(() => useRoutineEditing(1), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for the initial load to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    act(() => {
      result.current.startEditing()
    })

    const newContent = {
      id: 1,
      parentId: 1,
      name: 'Test Fretboard',
      description: 'Test description',
      resourceType: 'fretboard' as any,
      config: {
        type: 'fretboard' as any,
        id: 'temp-1'
      } as any,
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
      tags: []
    }

    act(() => {
      result.current.addContent(newContent)
    })

    expect(result.current.hasUnsavedChanges).toBe(true)
  })

  it('should handle invalid resourceId (0) gracefully', async () => {
    const { result } = renderHook(() => useRoutineEditing(0), {
      wrapper: ({ children }) => (
        <TestWrapper store={store} children={children} />
      )
    })

    // Wait for any potential async operations
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    // Should return default values for invalid resourceId
    expect(result.current.routine).toBeNull()
    expect(result.current.editingContents).toEqual([])
    expect(result.current.editingContents).toEqual([])
    expect(result.current.isEditing).toBe(false)
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.hasUnsavedChanges).toBe(false)

    // The hook doesn't validate resourceId, so it will make API calls
    // The API will handle invalid resourceId and return appropriate errors
    expect(globalThis.mockGet).toHaveBeenCalledWith(
      'fretstop',
      '/api/resources/0',
      {}
    )
  })
})
