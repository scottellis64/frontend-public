import { Box, Typography, useTheme, alpha } from '@mui/material'

import { Card, CardContent } from '@mui/material'

export const FeatureCard = ({
  icon,
  title,
  description
}: {
  icon: React.ReactNode
  title: string
  description: string
}) => {
  const theme = useTheme()
  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[4]
        },
        bgcolor: alpha(theme.palette.background.paper, 0.8)
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2,
            color: theme.palette.primary.main
          }}
        >
          {icon}
          <Typography variant='h6' sx={{ ml: 1 }}>
            {title}
          </Typography>
        </Box>
        <Typography variant='body1' color='text.secondary'>
          {description}
        </Typography>
      </CardContent>
    </Card>
  )
}
