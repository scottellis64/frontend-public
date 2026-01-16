import React, { useEffect, useState } from 'react'
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from '@mui/icons-material'
import { ResourceTypeName, ChordChartConfig } from '@fretstop/types'
import { useResources } from 'hooks'
import { ChordChartViewer, configToViewerProps } from 'components/chord-chart'

export const ChordChartManagerPage: React.FC = () => {
  const {
    resources,
    loading,
    error,
    getResources,
    deleteResource,
    clearError
  } = useResources()

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [resourceToDelete, setResourceToDelete] = useState<number | null>(null)

  // Load chord chart resources on mount
  useEffect(() => {
    getResources(ResourceTypeName.CHORD_CHART)
  }, [getResources])

  const handleDelete = async () => {
    if (resourceToDelete !== null) {
      try {
        await deleteResource({ id: resourceToDelete })
        setDeleteDialogOpen(false)
        setResourceToDelete(null)
      } catch (err) {
        console.error('Failed to delete resource:', err)
      }
    }
  }

  const openDeleteDialog = (resourceId: number) => {
    setResourceToDelete(resourceId)
    setDeleteDialogOpen(true)
  }

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false)
    setResourceToDelete(null)
  }

  if (loading && resources.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh'
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Container maxWidth='xl' sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2
          }}
        >
          <Typography variant='h4' component='h1'>
            Chord Chart Manager
          </Typography>
          <Button
            variant='contained'
            startIcon={<AddIcon />}
            href='/chord-charts/new'
          >
            New Chord Chart
          </Button>
        </Box>
        <Typography variant='body1' color='text.secondary'>
          Create and manage your chord chart collections
        </Typography>
      </Box>

      {error && (
        <Alert severity='error' onClose={clearError} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {resources.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            bgcolor: 'background.paper',
            borderRadius: 2
          }}
        >
          <Typography variant='h6' gutterBottom>
            No chord charts yet
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            Create your first chord chart collection to get started
          </Typography>
          <Button
            variant='contained'
            startIcon={<AddIcon />}
            href='/chord-charts/new'
          >
            Create Chord Chart
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {resources.map(resource => {
            const config = resource.config as ChordChartConfig
            const viewerProps = configToViewerProps(config)

            return (
              <Grid item xs={12} key={resource.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        mb: 2
                      }}
                    >
                      <Box>
                        <Typography variant='h6' gutterBottom>
                          {resource.name}
                        </Typography>
                        {resource.description && (
                          <Typography
                            variant='body2'
                            color='text.secondary'
                            sx={{ mb: 2 }}
                          >
                            {resource.description}
                          </Typography>
                        )}
                        {config.title && (
                          <Typography variant='caption' color='text.secondary'>
                            Config Title: {config.title}
                          </Typography>
                        )}
                      </Box>
                      <Box>
                        <IconButton
                          href={`/chord-charts/edit/${resource.id}`}
                          size='small'
                          sx={{ mr: 1 }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          onClick={() => openDeleteDialog(resource.id)}
                          size='small'
                          color='error'
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    {viewerProps.chords.length > 0 ? (
                      <ChordChartViewer {...viewerProps} />
                    ) : (
                      <Alert severity='info'>
                        This chord chart has no chords yet. Click edit to add
                        chords.
                      </Alert>
                    )}
                  </CardContent>
                  <CardActions>
                    <Typography variant='caption' color='text.secondary'>
                      {viewerProps.chords.length} chord
                      {viewerProps.chords.length !== 1 ? 's' : ''}
                    </Typography>
                  </CardActions>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
        <DialogTitle>Delete Chord Chart?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this chord chart? This action cannot
            be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog}>Cancel</Button>
          <Button onClick={handleDelete} color='error' variant='contained'>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}
