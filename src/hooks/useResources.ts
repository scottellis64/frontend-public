import { useState, useCallback } from 'react'
import { API } from 'aws-amplify'
import {
  ResourceCreateManifest,
  ResourceManifest,
  ResourceUpdateManifest,
  DeleteResourceManifest,
  GetResourceListQueryStringParameters,
  ResourceTypeName,
  ResourceConfig
} from '@fretstop/types'
import { BaseApiHookState } from '../types/hook-types'

export interface UseResourcesReturn extends BaseApiHookState {
  // State
  resources: ResourceManifest[]

  // CRUD operations
  getResources: (resourceType?: ResourceTypeName) => Promise<ResourceManifest[]>
  getResource: <T extends ResourceConfig>(
    resourceId: number
  ) => Promise<ResourceManifest<T>>
  createResource: (
    resource: ResourceCreateManifest
  ) => Promise<ResourceManifest>
  updateResource: (
    resource: ResourceUpdateManifest
  ) => Promise<ResourceManifest>
  deleteResource: (request: DeleteResourceManifest) => Promise<void>

  // Utility functions
  clearError: () => void
  setLoading: (loading: boolean) => void
  getDownloadUrl: (s3Key: string) => Promise<string>
}

export const useResources = (): UseResourcesReturn => {
  const [resources, setResources] = useState<ResourceManifest[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const getResources = useCallback(
    async (resourceType?: ResourceTypeName): Promise<ResourceManifest[]> => {
      try {
        setLoading(true)
        setError(null)

        const params: GetResourceListQueryStringParameters = {}
        if (resourceType) {
          params.resourceType = resourceType
        }

        const response = await API.get('fretstop', '/api/resources', {
          queryStringParameters: params
        })

        const fetchedResources = response.resources || []
        setResources(fetchedResources)
        return fetchedResources
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to fetch resources'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getResource = useCallback(
    async <T extends ResourceConfig>(
      resourceId: number
    ): Promise<ResourceManifest<T>> => {
      try {
        setLoading(true)
        setError(null)

        const response = await API.get(
          'fretstop',
          `/api/resources/${resourceId}`,
          {}
        )
        return response as ResourceManifest<T>
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to fetch resource'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const getDownloadUrl = useCallback(async (s3Key: string) => {
    try {
      setLoading(true)
      setError(null)

      const response = await API.get(
        'fretstop',
        '/api/resources/download-url',
        {
          queryStringParameters: { s3Key }
        }
      )
      return response.data.url as string
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to get download URL'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  const createResource = useCallback(
    async (resource: ResourceCreateManifest): Promise<ResourceManifest> => {
      try {
        setLoading(true)
        setError(null)

        const response = await API.post('fretstop', '/api/resources', {
          body: resource
        })

        // Extract the actual resource data from the API response
        const resourceData = response.data || response

        // Add the new resource to the local state
        setResources(prev => [...prev, resourceData])
        return resourceData
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to create resource'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updateResource = useCallback(
    async (resource: ResourceUpdateManifest): Promise<ResourceManifest> => {
      try {
        setLoading(true)
        setError(null)

        // Remove the id field from the resource since it shouldn't be updated
        const { id, ...updateData } = resource

        const response = await API.put('fretstop', '/api/resources', {
          body: {
            resourceUpdate: {
              id: id,
              ...updateData
            }
          }
        })

        // Update the resource in local state
        setResources(prev =>
          prev.map(r => (r.id === resource.id ? response : r))
        )
        return response
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to update resource'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const deleteResource = useCallback(
    async (request: DeleteResourceManifest): Promise<void> => {
      try {
        setLoading(true)
        setError(null)

        await API.del('fretstop', '/api/resources', {
          body: request
        })

        // Remove the resource from local state
        setResources(prev => prev.filter(r => r.id !== request.id))
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to delete resource'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return {
    resources,
    loading,
    error,
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    clearError,
    setLoading,
    getDownloadUrl
  }
}
