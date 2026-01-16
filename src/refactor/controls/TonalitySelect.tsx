import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { useAppDispatch, useAppSelector } from 'store'
import { selectTonality, selectScaleType, selectModeEnabled } from 'store/notation-selectors'
import { setTonality } from 'store/reducers/notation'
import { ScaleType, Tonality } from '@fretstop/types'

export const TonalitySelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectTonality)
  const scaleType = useAppSelector(selectScaleType)

  const modeEnabled = useAppSelector(selectModeEnabled)
  const disabled = modeEnabled || scaleType === ScaleType.MODE

  return (
    <FormControl fullWidth size='small' disabled={disabled}>
      <InputLabel id='tonality-label'>Key</InputLabel>
      <Select
        labelId='tonality-label'
        label='Key'
        value={value}
        onChange={e => dispatch(setTonality(e.target.value as Tonality))}
        data-testid='tonality-select'
      >
        <MenuItem value='major'>Major</MenuItem>
        <MenuItem value='minor'>Minor</MenuItem>
      </Select>
    </FormControl>
  )
}

