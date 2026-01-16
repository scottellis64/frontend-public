import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { useAppDispatch, useAppSelector } from 'store'
import { selectOrientation } from 'store/notation-selectors'
import { setOrientation } from 'store/reducers/notation'

export const OrientationSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectOrientation)

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='orientation-label'>Orientation</InputLabel>
      <Select
        labelId='orientation-label'
        label='Orientation'
        value={value}
        onChange={e =>
          dispatch(setOrientation(e.target.value as 'horizontal' | 'vertical'))
        }
        data-testid='orientation-select'
      >
        <MenuItem value='horizontal'>Horizontal</MenuItem>
        <MenuItem value='vertical'>Vertical</MenuItem>
      </Select>
    </FormControl>
  )
}

