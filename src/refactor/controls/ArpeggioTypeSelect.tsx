import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { ArpeggioType } from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import { setArpeggioType } from 'store/reducers/notation'
import { selectArpeggioType } from 'store/notation-selectors'

export const ArpeggioTypeSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectArpeggioType)

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='arpeggio-type-label'>Arpeggio/Triad</InputLabel>
      <Select
        labelId='arpeggio-type-label'
        label='Arpeggio/Triad'
        value={value ?? ''}
        onChange={e =>
          dispatch(
            setArpeggioType(
              e.target.value ? (e.target.value as ArpeggioType) : undefined
            )
          )
        }
        displayEmpty
        data-testid='arpeggio-type-select'
      >
        <MenuItem value=''>
          <em>None</em>
        </MenuItem>
        {Object.values(ArpeggioType).map(at => (
          <MenuItem key={at} value={at}>
            {at.replace(/_/g, ' ')}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}

