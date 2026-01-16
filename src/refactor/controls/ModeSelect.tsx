import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { Mode, ScaleType } from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import { setMode, setModeEnabled, setScaleType } from 'store/reducers/notation'
import { selectModeEnabled, selectMode, selectScaleType } from 'store/notation-selectors'

export const ModeSelect = () => {
  const dispatch = useAppDispatch()
  const scaleType = useAppSelector(selectScaleType)
  const modeEnabled = useAppSelector(selectModeEnabled)
  const currentMode = useAppSelector(selectMode)
  const isMode = scaleType === ScaleType.MODE || modeEnabled
  const value = isMode ? currentMode : Mode.IONIAN

  return (
    <FormControl fullWidth size='small' disabled={!modeEnabled}>
      <InputLabel id='mode-label'>Mode</InputLabel>
      <Select
        labelId='mode-label'
        label='Mode'
        value={value}
        onChange={e => {
          dispatch(setModeEnabled(true))
          dispatch(setScaleType(ScaleType.MODE))
          dispatch(setMode(e.target.value as Mode))
        }}
        data-testid='mode-select'
      >
        <MenuItem value={Mode.IONIAN}>Ionian</MenuItem>
        <MenuItem value={Mode.DORIAN}>Dorian</MenuItem>
        <MenuItem value={Mode.PHRYGIAN}>Phrygian</MenuItem>
        <MenuItem value={Mode.LYDIAN}>Lydian</MenuItem>
        <MenuItem value={Mode.MIXOLYDIAN}>Mixolydian</MenuItem>
        <MenuItem value={Mode.AEOLIAN}>Aeolian</MenuItem>
        <MenuItem value={Mode.LOCRIAN}>Locrian</MenuItem>
      </Select>
    </FormControl>
  )
}

