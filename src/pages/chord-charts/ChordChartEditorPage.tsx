import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress
} from '@mui/material'
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as BackIcon
} from '@mui/icons-material'
import { ResourceTypeName, ChordChartConfig } from '@fretstop/types'
import { useResources } from 'hooks'
import { ChordChartConfig as ChordChartConfigComponent } from 'components/routine/config'
import { ChordChartViewer, configToViewerProps } from 'components/chord-chart'

export const ChordChartEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    loading,
    error,
    getResource,
    createResource,
    updateResource,
    clearError
  } = useResources()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [config, setConfig] = useState<Partial<ChordChartConfig>>({
    type: ResourceTypeName.CHORD_CHART,
    chords: [],
    spacing: 2
  })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const isEditing = !!id

  // Load resource if editing
  useEffect(() => {
    if (isEditing && id) {
      getResource<ChordChartConfig>(parseInt(id))
        .then(resource => {
          setName(resource.name || '')
          setDescription(resource.description || '')
          setConfig(resource.config || config)
        })
        .catch(err => {
          console.error('Failed to load resource:', err)
        })
    }
  }, [id, isEditing])

  const handleSave = async () => {
    setSaving(true)
    setSaveError(null)

    try {
      // Validate
      if (!name.trim()) {
        setSaveError('Name is required')
        setSaving(false)
        return
      }

      if (!config.chords || config.chords.length === 0) {
        setSaveError('Please add at least one chord')
        setSaving(false)
        return
      }

      if (isEditing && id) {
        // Update existing resource
        await updateResource({
          id: parseInt(id),
          name: name.trim(),
          description: description.trim() || undefined,
          config: config as ChordChartConfig
        })
      } else {
        // Create new resource
        await createResource({
          name: name.trim(),
          description: description.trim() || undefined,
          resourceType: ResourceTypeName.CHORD_CHART,
          config: config as ChordChartConfig
        })
      }

      // Navigate back to manager
      navigate('/chord-charts')
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to save chord chart'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/chord-charts')
  }

  const viewerProps =
    config.chords && config.chords.length > 0
      ? configToViewerProps(config as ChordChartConfig)
      : null

  if (loading && isEditing) {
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
    <Container maxWidth='lg' sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/chord-charts')}
          sx={{ mb: 2 }}
        >
          Back to Manager
        </Button>
        <Typography variant='h4' component='h1'>
          {isEditing ? 'Edit' : 'Create'} Chord Chart
        </Typography>
      </Box>

      {(error || saveError) && (
        <Alert
          severity='error'
          onClose={() => {
            clearError()
            setSaveError(null)
          }}
          sx={{ mb: 3 }}
        >
          {error || saveError}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Basic Info */}
        <Paper sx={{ p: 3 }}>
          <Typography variant='h6' gutterBottom>
            Basic Information
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField
              label='Name'
              value={name}
              onChange={e => setName(e.target.value)}
              fullWidth
              required
              placeholder='e.g., Basic Open Chords, Jazz Progressions'
            />
            <TextField
              label='Description'
              value={description}
              onChange={e => setDescription(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder='Describe this chord chart collection...'
            />
          </Box>
        </Paper>

        {/* Configuration */}
        <Paper sx={{ p: 3 }}>
          <Typography variant='h6' gutterBottom>
            Chord Configuration
          </Typography>
          <Box sx={{ mt: 2 }}>
            <ChordChartConfigComponent
              config={config}
              onChange={setConfig}
            />
          </Box>
        </Paper>

        {/* Preview */}
        {viewerProps && (
          <Paper sx={{ p: 3 }}>
            <Typography variant='h6' gutterBottom>
              Preview
            </Typography>
            <Box sx={{ mt: 2 }}>
              <ChordChartViewer {...viewerProps} />
            </Box>
          </Paper>
        )}

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant='outlined'
            startIcon={<CancelIcon />}
            onClick={handleCancel}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saving || !name.trim()}
          >
            {saving ? 'Saving...' : isEditing ? 'Update' : 'Create'}
          </Button>
        </Box>
      </Box>
    </Container>
  )
}
