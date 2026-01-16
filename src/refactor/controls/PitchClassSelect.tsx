import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { PitchClass } from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import { setRootPitchClass } from 'store/reducers/notation'
import { selectRootPitchClass } from 'store/notation-selectors'

export const PitchClassSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectRootPitchClass)

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='pitch-class-label'>Root Note</InputLabel>
      <Select
        labelId='pitch-class-label'
        label='Root Note'
        value={value}
        onChange={e => dispatch(setRootPitchClass(e.target.value as PitchClass))}
        data-testid='pitch-class-select'
      >
        {Object.values(PitchClass).map(pc => (
          <MenuItem key={pc} value={pc}>
            {pc}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}

