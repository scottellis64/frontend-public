import {
  ResourceTypeName,
  ResourceManifest,
  ResourceConfigManifest
} from '@fretstop/types'

export interface RoutineSection {
  id: string
  name: string
  description: string
  resourceType: ResourceTypeName
  parentId: number
  config: ResourceConfigManifest
}

export interface RoutineState {
  routines: Record<number, ResourceManifest>
  routineList: ResourceManifest[] // List of all routines
  routineContents: Record<number, ResourceManifest<ResourceConfigManifest>[]>
  loading: boolean
  error: string | null
  editingRoutineId: number | null
  editingContents: Record<number, ResourceManifest<ResourceConfigManifest>[]> // Local editing state
}
