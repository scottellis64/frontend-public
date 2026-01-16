import React from 'react'
import { Typography, Card, CardContent } from '@mui/material'

export const MeetingInstructions: React.FC = () => {
  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant='h6' gutterBottom>
          How to Test
        </Typography>
        <Typography variant='body2' paragraph>
          1. Create a new meeting by clicking "Create New Meeting"
        </Typography>
        <Typography variant='body2' paragraph>
          2. Click "Start Meeting" to begin the video call
        </Typography>
        <Typography variant='body2' paragraph>
          3. To test with another browser/session:
        </Typography>
        <Typography variant='body2' component='div' sx={{ pl: 2 }}>
          • Copy the Meeting ID shown above • Open another browser or incognito
          window • Log in with a different account (or create one) • Navigate to
          the Meetings page • Paste the Meeting ID and click "Join" • Click
          "Start Meeting" to join the existing call
        </Typography>
      </CardContent>
    </Card>
  )
}
