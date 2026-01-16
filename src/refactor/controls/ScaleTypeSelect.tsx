import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { ScaleType } from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import { setModeEnabled, setScaleType } from 'store/reducers/notation'
import { selectModeEnabled, selectScaleType } from 'store/notation-selectors'

const MODE_OPTION_VALUE = 'MODE'

const SCALE_OPTIONS: {
  value: ScaleType | typeof MODE_OPTION_VALUE
  label: string
}[] = [
  { value: ScaleType.DIATONIC, label: 'Diatonic' },
  { value: ScaleType.PENTATONIC, label: 'Pentatonic' },
  { value: ScaleType.BLUES, label: 'Blues' },
  { value: MODE_OPTION_VALUE, label: 'Mode' }
]

export const ScaleTypeSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectScaleType)
  const modeEnabled = useAppSelector(selectModeEnabled)
  const selectValue = modeEnabled ? MODE_OPTION_VALUE : value

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='scale-type-label'>Scale Type</InputLabel>
      <Select
        labelId='scale-type-label'
        label='Scale Type'
        value={selectValue}
        onChange={e => {
          const next = e.target.value as ScaleType | typeof MODE_OPTION_VALUE
          if (next === MODE_OPTION_VALUE) {
            // Default to Ionian when switching into Mode.
            dispatch(setModeEnabled(true))
            dispatch(setScaleType(ScaleType.DIATONIC))
          } else {
            dispatch(setModeEnabled(false))
            dispatch(setScaleType(next))
          }
        }}
        data-testid='scale-type-select'
      >
        {SCALE_OPTIONS.map(opt => (
          <MenuItem
            key={opt.label + opt.value}
            value={opt.value}
            disabled={false}
          >
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
