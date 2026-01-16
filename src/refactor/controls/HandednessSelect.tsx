import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { useAppDispatch, useAppSelector } from 'store'
import { selectHandedness } from 'store/notation-selectors'
import { setHandedness } from 'store/reducers/notation'

export const HandednessSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectHandedness)

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='handedness-label'>Handedness</InputLabel>
      <Select
        labelId='handedness-label'
        label='Handedness'
        value={value}
        onChange={e =>
          dispatch(setHandedness(e.target.value as 'right' | 'left'))
        }
        data-testid='handedness-select'
      >
        <MenuItem value='right'>Right-Handed</MenuItem>
        <MenuItem value='left'>Left-Handed</MenuItem>
      </Select>
    </FormControl>
  )
}

