import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { API } from 'aws-amplify'
import {
  AppDispatch,
  RootState,
  fetchAudioResources as fetchAudioResourcesThunk,
  getAudioResourceWithChildren as getAudioResourceWithChildrenThunk,
  convertAudio as convertAudioThunk,
  generateSpeedVariations as generateSpeedVariationsThunk,
  deleteAudio as deleteAudioThunk,
  updateAudioResourceThunk,
  clearAudioError
} from 'store'

import { BaseApiHookState } from 'types'
import {
  ResourceManifest,
  ResourceTypeName,
  AudioConfig
} from '@fretstop/types'
import config from 'src/config'

export interface ConvertAudioOperation {
  (file: File, format: string): Promise<Blob>
}

export interface GenerateSpeedVariationsOperation {
  (audioId: number, speeds: number[]): Promise<{ jobId: string }>
}

export interface GetAudioResourceWithChildrenOperation {
  (audioId: number): Promise<{
    resource: ResourceManifest<AudioConfig>
    children: ResourceManifest<AudioConfig>[]
  }>
}

export interface DeleteAudioOperation {
  (audioId: number): Promise<void>
}

export interface UpdateAudioResourceOperation {
  (
    resourceId: number,
    updates: Partial<ResourceManifest<AudioConfig>>
  ): Promise<void>
}

export interface FetchAudioResourcesOperation {
  (): Promise<ResourceManifest<AudioConfig>[]>
}

export interface UseAudioApiReturn extends BaseApiHookState {
  // State
  resources: ResourceManifest<AudioConfig>[]

  // Operations
  fetchAudioFiles: FetchAudioResourcesOperation
  convertAudio: ConvertAudioOperation
  getAudioResourceWithChildren: GetAudioResourceWithChildrenOperation
  generateSpeedVariations: GenerateSpeedVariationsOperation
  deleteAudio: DeleteAudioOperation
  updateAudioResource: UpdateAudioResourceOperation

  // Utility functions
  clearError: () => void
}

export const useAudioApi = (): UseAudioApiReturn => {
  const dispatch = useDispatch<AppDispatch>()
  const { resources, loading, error } = useSelector(
    (state: RootState) => state.audio
  )

  const clearErrorAction = useCallback(() => {
    dispatch(clearAudioError())
  }, [dispatch])

  const fetchAudioFiles = useCallback(async (): Promise<
    ResourceManifest<AudioConfig>[]
  > => {
    const result = await dispatch(fetchAudioResourcesThunk())
    return result.payload as ResourceManifest<AudioConfig>[]
  }, [dispatch])

  const convertAudio = useCallback(
    async (file: File, format: string): Promise<Blob> => {
      const result = await dispatch(convertAudioThunk({ file, format }))
      return result.payload as Blob
    },
    [dispatch]
  )

  const getAudioResourceWithChildren = useCallback(
    async (
      audioId: number
    ): Promise<{
      resource: ResourceManifest<AudioConfig>
      children: ResourceManifest<AudioConfig>[]
    }> => {
      const result = await dispatch(getAudioResourceWithChildrenThunk(audioId))
      return result.payload as {
        resource: ResourceManifest<AudioConfig>
        children: ResourceManifest<AudioConfig>[]
      }
    },
    [dispatch]
  )

  const generateSpeedVariations = useCallback(
    async (audioId: number, speeds: number[]): Promise<{ jobId: string }> => {
      const result = await dispatch(
        generateSpeedVariationsThunk({ audioId, speeds })
      )
      return result.payload as { jobId: string }
    },
    [dispatch]
  )

  const deleteAudio = useCallback(
    async (audioId: number): Promise<void> => {
      await dispatch(deleteAudioThunk(audioId))
    },
    [dispatch]
  )

  const updateAudioResource = useCallback(
    async (
      id: number,
      updates: Partial<ResourceManifest<AudioConfig>>
    ): Promise<void> => {
      await dispatch(updateAudioResourceThunk({ id, updates }))
    },
    [dispatch]
  )

  return useMemo(
    () => ({
      // State
      resources,
      loading,
      error,

      // Operations
      fetchAudioFiles,
      convertAudio,
      getAudioResourceWithChildren,
      generateSpeedVariations,
      deleteAudio,
      updateAudioResource,

      // Utility functions
      clearError: clearErrorAction
    }),
    [
      resources,
      loading,
      error,
      fetchAudioFiles,
      convertAudio,
      getAudioResourceWithChildren,
      generateSpeedVariations,
      deleteAudio,
      updateAudioResource,
      clearErrorAction
    ]
  )
}
