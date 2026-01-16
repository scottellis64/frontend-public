import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { PatternKind, ScaleType } from '@fretstop/types'
import { useAppDispatch, useAppSelector } from 'store'
import { setPatternKind, setScaleType } from 'store/reducers/notation'
import { selectPatternKind } from 'store/notation-selectors'

const ALLOWED_KINDS: PatternKind[] = [
  PatternKind.SCALE,
  PatternKind.CAGED,
  PatternKind.ARPEGGIO,
  PatternKind.TRIAD
]

export const PatternKindSelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectPatternKind)

  const handleChange = (next: PatternKind) => {
    dispatch(setPatternKind(next))
    if (next === PatternKind.TRIAD || next === PatternKind.ARPEGGIO) {
      // Force diatonic context for harmonic structures; keep tonality as-is.
      dispatch(setScaleType(ScaleType.DIATONIC))
    }
  }

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='pattern-kind-label'>Pattern Kind</InputLabel>
      <Select
        labelId='pattern-kind-label'
        label='Pattern Kind'
        value={value}
        onChange={e => handleChange(e.target.value as PatternKind)}
        data-testid='pattern-kind-select'
      >
        {ALLOWED_KINDS.map(kind => (
          <MenuItem key={kind} value={kind}>
            {kind}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
