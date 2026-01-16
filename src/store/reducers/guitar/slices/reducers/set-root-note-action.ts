import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState, Note } from 'types'
import { ensureInstance } from '.'

export type SetRootNoteAction = PayloadAction<{ id: string; note: Note }>

export const setRootNote: CaseReducer<GuitarState, SetRootNoteAction> = (
  state,
  action
) => {
  ensureInstance(state, action.payload.id)
  state.instances[action.payload.id].rootNote = action.payload.note
}
