import { Stack, Paper, Typography, Divider } from '@mui/material'
import { FretboardRedux } from './components'
import {
  PitchClassSelect,
  TonalitySelect,
  ScaleTypeSelect,
  ModeSelect,
  PatternKindSelect,
  PatternGeometrySelect,
  NashvilleToggle,
  OrientationSelect,
  HandednessSelect
} from './controls'

export const RefactorSandbox = () => {
  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Typography variant='h6' gutterBottom>
          Notation Controls (Refactor)
        </Typography>
        <Stack spacing={2} direction='row' flexWrap='wrap' useFlexGap>
          <PitchClassSelect />
          <TonalitySelect />
          <ScaleTypeSelect />
          <ModeSelect />
          <PatternKindSelect />
          <PatternGeometrySelect />
          <NashvilleToggle />
          <OrientationSelect />
          <HandednessSelect />
        </Stack>
      </Paper>

      <Divider />

      <FretboardRedux id='refactor-fretboard' />
    </Stack>
  )
}
