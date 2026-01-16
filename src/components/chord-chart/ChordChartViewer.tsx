import React from 'react'
import { Box, Grid, Typography } from '@mui/material'
import { ChordChart, ChordData } from '.'

export interface ChordChartItem {
  id: string
  chord: ChordData
  name?: string
}

export interface ChordChartViewerProps {
  /** Array of chord chart items to display */
  chords: ChordChartItem[]
  /** Spacing between chord charts */
  spacing?: number
  /** Custom styles */
  sx?: any
}

export const ChordChartViewer: React.FC<ChordChartViewerProps> = ({
  chords,
  spacing = 2,
  sx
}) => {
  if (!chords || chords.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 200,
          ...sx
        }}
      >
        <Typography variant='body2' color='text.secondary'>
          No chord charts to display
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', ...sx }}>
      <Grid container spacing={spacing}>
        {chords.map(chordItem => (
          <Grid key={chordItem.id} item xs={12} sm={6} md={4} lg={3} xl={2}>
            <ChordChart
              chord={chordItem.chord}
              name={chordItem.name}
              height={150}
              width={120}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
