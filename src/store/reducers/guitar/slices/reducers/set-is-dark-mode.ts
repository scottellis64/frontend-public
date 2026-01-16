import { CaseReducer, PayloadAction } from '@reduxjs/toolkit'
import { GuitarState } from 'types'

export type SetIsDarkModeAction = PayloadAction<boolean>

export const setIsDarkMode: CaseReducer<GuitarState, SetIsDarkModeAction> = (
  state: GuitarState,
  action: PayloadAction<boolean>
) => {
  state.isDarkMode = action.payload
}
