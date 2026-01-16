import { useEffect } from 'react'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import {
  PatternName,
  Mode,
  ScaleType,
  Tonality
} from '@fretstop/types'
import {
  DIATONIC_GEOMETRIES,
  isPatternValidForScale
} from '@fretstop/music-theory'
import { useAppDispatch, useAppSelector } from 'store'
import { setPatternGeometryId } from 'store/reducers/notation'
import {
  selectPatternGeometryId,
  selectScaleType,
  selectTonality,
  selectMode,
  selectModeEnabled
} from 'store/notation-selectors'

export const PatternGeometrySelect = () => {
  const dispatch = useAppDispatch()
  const value = useAppSelector(selectPatternGeometryId)
  const scaleType = useAppSelector(selectScaleType)
  const tonality = useAppSelector(selectTonality)
  const mode = useAppSelector(selectMode)
  const modeEnabled = useAppSelector(selectModeEnabled)

  // Filter options to show only valid patterns for the current scale
  const validOptions = DIATONIC_GEOMETRIES.filter(p => 
    isPatternValidForScale(p.id, scaleType, tonality, mode, modeEnabled)
  )

  // Auto-switch to no pattern when the current pattern becomes invalid
  useEffect(() => {
    if (value === null) return // Already no pattern selected
    const isCurrentValid = isPatternValidForScale(value, scaleType, tonality, mode, modeEnabled)
    if (!isCurrentValid) {
      // Clear pattern selection when it becomes invalid for the current scale
      dispatch(setPatternGeometryId(null))
    }
  }, [value, scaleType, tonality, mode, modeEnabled, dispatch])

  return (
    <FormControl fullWidth size='small'>
      <InputLabel id='pattern-geometry-label' shrink>
        Pattern Geometry
      </InputLabel>
      <Select
        labelId='pattern-geometry-label'
        label='Pattern Geometry'
        value={value ?? ''}
        displayEmpty
        notched
        renderValue={selected => {
          if (!selected) {
            return 'None'
          }
          return selected
        }}
        onChange={e => {
          const newValue = e.target.value
          dispatch(
            setPatternGeometryId(
              newValue === '' ? null : (newValue as PatternName)
            )
          )
        }}
        data-testid='pattern-geometry-select'
      >
        <MenuItem value=''>None</MenuItem>
        {validOptions.map(p => (
          <MenuItem
            key={p.id}
            value={p.id}
          >
            {p.id}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
