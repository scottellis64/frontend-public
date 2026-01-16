import { FormControlLabel, Switch } from '@mui/material'
import { useAppDispatch, useAppSelector } from 'store'
import { setUseNashville } from 'store/reducers/notation'
import { selectUseNashville } from 'store/notation-selectors'

export const NashvilleToggle = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectUseNashville)

  return (
    <FormControlLabel
      control={
        <Switch
          checked={value}
          onChange={(_, checked) => dispatch(setUseNashville(checked))}
          color='primary'
          data-testid='nashville-toggle'
        />
      }
      label='Nashville Numbers'
    />
  )
}
