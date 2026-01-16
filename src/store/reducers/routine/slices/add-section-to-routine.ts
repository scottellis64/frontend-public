import { PayloadAction } from '@reduxjs/toolkit'
import { ResourceManifest, RoutineSectionConfig } from '@fretstop/types'

export type AddSectionToRoutineAction = PayloadAction<{
  parentRoutineId: number
  section: ResourceManifest<RoutineSectionConfig>
}>

export const addSectionToRoutine = (
  state: any,
  action: AddSectionToRoutineAction
) => {
  const { parentRoutineId, section } = action.payload
  const routine = state.routines[parentRoutineId]
  if (routine && routine.children) {
    routine.children.push(section)
    state.routines[parentRoutineId] = routine
  }
}
