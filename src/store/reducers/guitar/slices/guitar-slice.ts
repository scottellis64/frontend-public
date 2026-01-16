import { createSlice, Slice } from '@reduxjs/toolkit'
import { GuitarState } from 'types'

import {
  setRootNote as setRootNoteSlice,
  setScaleType as setScaleTypeSlice,
  setDisplayType as setDisplayTypeSlice,
  setArpeggioType as setArpeggioTypeSlice,
  setUseNashville as setUseNashvilleSlice,
  setCagedPattern as setCagedPatternSlice,
  setERelativePattern as setERelativePatternSlice,
  addInstance as addInstanceSlice,
  removeInstance as removeInstanceSlice,
  updateInstancesOrder as updateInstancesOrderSlice,
  setFrets as setFretsSlice,
  setFretWidth as setFretWidthSlice,
  setInstanceConfig as setInstanceConfigSlice,
  setIsDarkMode as setIsDarkModeSlice
} from '.'

const initialState: GuitarState = {
  instances: {},
  isDarkMode: false
}

const guitarSlice: Slice<GuitarState> = createSlice({
  name: 'guitar',
  initialState,
  reducers: {
    setRootNote: setRootNoteSlice,
    setScaleType: setScaleTypeSlice,
    setDisplayType: setDisplayTypeSlice,
    setArpeggioType: setArpeggioTypeSlice,
    setUseNashville: setUseNashvilleSlice,
    setIsDarkMode: setIsDarkModeSlice,
    setCagedPattern: setCagedPatternSlice,
    setERelativePattern: setERelativePatternSlice,
    addInstance: addInstanceSlice,
    removeInstance: removeInstanceSlice,
    updateInstancesOrder: updateInstancesOrderSlice,
    setFrets: setFretsSlice,
    setFretWidth: setFretWidthSlice,
    setInstanceConfig: setInstanceConfigSlice
  }
})

export const {
  setRootNote,
  setScaleType,
  setDisplayType,
  setArpeggioType,
  setUseNashville,
  setIsDarkMode,
  setCagedPattern,
  setERelativePattern,
  addInstance,
  removeInstance,
  updateInstancesOrder,
  setFrets,
  setFretWidth,
  setInstanceConfig
} = guitarSlice.actions

export default guitarSlice.reducer
