import {
  ResourceManifest,
  RoutineConfig,
  RoutineSectionConfig
} from '@fretstop/types'

// Utility function to get the default section ID from a routine
export const getDefaultSectionId = (
  routine: ResourceManifest<RoutineConfig>
): number | null => {
  return routine.config?.defaultSectionId || null
}

// Utility function to find the default section from a routine's children
export const findDefaultSection = (
  routine: ResourceManifest<RoutineConfig>
): ResourceManifest<RoutineSectionConfig> | null => {
  const defaultSectionId = getDefaultSectionId(routine)

  if (defaultSectionId && routine.children) {
    const child = routine.children.find(
      (child: ResourceManifest) => child.id === defaultSectionId
    )
    return child as ResourceManifest<RoutineSectionConfig> | null
  }

  return null
}
