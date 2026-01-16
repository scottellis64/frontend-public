import React, { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import {
  Box,
  Button,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  Chip,
  Card,
  CardContent
} from '@mui/material'
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  PhotoCamera as PhotoCameraIcon,
  Edit as EditIcon
} from '@mui/icons-material'

import { AvatarSelector } from 'components'
import { AvatarRenderer } from '../avatar/AvatarRenderer'
import { ProfileEditData } from 'types'

interface ProfileEditorProps {
  open: boolean
  onClose: () => void
  onSave: (changedData: Partial<ProfileEditData>) => Promise<void>
  currentProfile: ProfileEditData
}

export type { ProfileEditData }

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  open,
  onClose,
  onSave,
  currentProfile
}) => {
  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { dirtyFields, isDirty }
  } = useForm<ProfileEditData>({
    defaultValues: currentProfile,
    mode: 'onChange'
  })

  // Reset form when dialog opens or currentProfile changes
  useEffect(() => {
    if (open) {
      reset(currentProfile)
      setError(null)
    }
  }, [open, currentProfile, reset])

  // Watch avatar field for changes
  const avatar = watch('avatar')

  const handleAvatarSelect = (newAvatar: string | File) => {
    // Handle avatar selection - in new architecture, this would update avatarResourceId
    // For now, we'll keep the legacy avatar field for compatibility
    if (typeof newAvatar === 'string') {
      setValue('avatar', newAvatar, { shouldDirty: true })
    } else {
      console.warn(
        'File upload received in ProfileEditor - this should be handled by AvatarSelector'
      )
      setValue('avatar', null, { shouldDirty: true })
    }
    setIsAvatarSelectorOpen(false)
  }

  const onSubmit = async (data: ProfileEditData) => {
    try {
      setSaving(true)
      setError(null)

      // Only send changed fields
      const changedData: Partial<ProfileEditData> = {}
      for (const key in dirtyFields) {
        // eslint-disable-next-line no-prototype-builtins
        if (dirtyFields.hasOwnProperty(key)) {
          const value = data[key as keyof ProfileEditData]
          // For userName, validate it if it's being changed
          if (key === 'userName') {
            const userNameValue = value as string
            if (!userNameValue || userNameValue.trim() === '') {
              setError('Username is required and cannot be empty')
              return
            }

            if (userNameValue.length < 3) {
              setError('Username must be at least 3 characters')
              return
            }

            if (!/^[a-zA-Z0-9_-]+$/.test(userNameValue)) {
              setError(
                'Username can only contain letters, numbers, underscores, and hyphens'
              )
              return
            }

            ;(changedData as any)[key] = userNameValue
          } else if (value !== '' && value !== null && value !== undefined) {
            ;(changedData as any)[key] = value
          }
        }
      }

      // If no changes, return early
      if (Object.keys(changedData).length === 0) {
        return
      }

      // Save the data - the hook will update Redux state
      await onSave(changedData)

      // Close immediately - Redux state is already updated
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    reset(currentProfile)
    setError(null)
    onClose()
  }

  const changedFields = Object.keys(dirtyFields)

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
        <DialogTitle>
          <Box
            display='flex'
            justifyContent='space-between'
            alignItems='center'
          >
            <Typography variant='h6'>Edit Profile</Typography>
            <IconButton onClick={handleClose}>
              <CancelIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          {error && (
            <Alert severity='error' sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Show changed fields indicator */}
          {isDirty && (
            <Alert severity='info' sx={{ mb: 3 }} icon={<EditIcon />}>
              <Box>
                <Typography variant='body2' sx={{ mb: 1 }}>
                  Changes detected in the following fields:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {changedFields.map(field => (
                    <Chip
                      key={field}
                      label={field
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/^./, str => str.toUpperCase())}
                      size='small'
                      color='primary'
                      variant='outlined'
                    />
                  ))}
                </Box>
              </Box>
            </Alert>
          )}

          <Box
            component='form'
            onSubmit={handleSubmit(onSubmit)}
            display='flex'
            flexDirection='column'
            gap={4}
          >
            {/* Avatar Section */}
            <Card variant='outlined' sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box
                  display='flex'
                  flexDirection='column'
                  alignItems='center'
                  gap={2}
                >
                  <Box position='relative'>
                    <AvatarRenderer
                      avatar={avatar}
                      fallback={
                        watch('userName')?.charAt(0)?.toUpperCase() || 'U'
                      }
                      size={100}
                      sx={{
                        bgcolor: 'primary.main'
                      }}
                    />
                    <IconButton
                      size='small'
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        bgcolor: 'background.paper',
                        border: 1,
                        borderColor: 'divider',
                        '&:hover': {
                          bgcolor: 'background.paper'
                        }
                      }}
                      onClick={() => setIsAvatarSelectorOpen(true)}
                    >
                      <PhotoCameraIcon fontSize='small' />
                    </IconButton>
                  </Box>
                  <Button
                    variant='outlined'
                    size='small'
                    onClick={() => setIsAvatarSelectorOpen(true)}
                  >
                    Change Avatar
                  </Button>
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    textAlign='center'
                  >
                    Choose from music-themed avatars or upload your own
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Basic Information Section */}
            <Card variant='outlined' sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant='h6' gutterBottom sx={{ mb: 3 }}>
                  Basic Information
                </Typography>

                <Box
                  display='grid'
                  gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                  gap={2}
                >
                  <Controller
                    name='userName'
                    control={control}
                    rules={{
                      required: 'Username is required',
                      minLength: {
                        value: 3,
                        message: 'Username must be at least 3 characters'
                      },
                      pattern: {
                        value: /^[a-zA-Z0-9_-]+$/,
                        message:
                          'Username can only contain letters, numbers, underscores, and hyphens'
                      }
                    }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Username'
                        helperText='This is your unique username (3+ characters, letters, numbers, _, -)'
                        error={!!fieldState.error}
                        color={dirtyFields.userName ? 'primary' : undefined}
                        value={field.value || ''}
                      />
                    )}
                  />
                  <Controller
                    name='email'
                    control={control}
                    rules={{
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Email Address'
                        type='email'
                        helperText='Your email address for notifications and account recovery'
                        error={!!fieldState.error}
                        color={dirtyFields.email ? 'primary' : undefined}
                      />
                    )}
                  />
                </Box>
              </CardContent>
            </Card>

            {/* Personal Details Section */}
            <Card variant='outlined' sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant='h6' gutterBottom sx={{ mb: 3 }}>
                  Personal Details
                </Typography>

                <Box
                  display='grid'
                  gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                  gap={2}
                >
                  <Controller
                    name='firstName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='First Name'
                        value={field.value || ''}
                        color={dirtyFields.firstName ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='middleName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Middle Name'
                        value={field.value || ''}
                        color={dirtyFields.middleName ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='lastName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Last Name'
                        value={field.value || ''}
                        color={dirtyFields.lastName ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='phone'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Phone'
                        value={field.value || ''}
                        color={dirtyFields.phone ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Box sx={{ gridColumn: '1 / -1' }}>
                    <Controller
                      name='middleNamePreferred'
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={field.value || false}
                              onChange={field.onChange}
                              color={
                                dirtyFields.middleNamePreferred
                                  ? 'primary'
                                  : undefined
                              }
                            />
                          }
                          label='I prefer to be called by my middle name'
                        />
                      )}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Address Information Section */}
            <Card variant='outlined' sx={{ borderRadius: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant='h6' gutterBottom sx={{ mb: 3 }}>
                  Address Information
                </Typography>

                <Box
                  display='grid'
                  gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                  gap={2}
                >
                  <Box sx={{ gridColumn: '1 / -1' }}>
                    <Controller
                      name='address'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label='Address'
                          value={field.value || ''}
                          color={dirtyFields.address ? 'primary' : undefined}
                        />
                      )}
                    />
                  </Box>

                  <Controller
                    name='city'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='City'
                        value={field.value || ''}
                        color={dirtyFields.city ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='state'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='State/Province'
                        value={field.value || ''}
                        color={dirtyFields.state ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='zip'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='ZIP/Postal Code'
                        value={field.value || ''}
                        color={dirtyFields.zip ? 'primary' : undefined}
                      />
                    )}
                  />

                  <Controller
                    name='country'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label='Country'
                        value={field.value || ''}
                        color={dirtyFields.country ? 'primary' : undefined}
                      />
                    )}
                  />
                </Box>
              </CardContent>
            </Card>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button onClick={handleClose} disabled={saving} size='large'>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            variant='contained'
            startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
            disabled={saving || !isDirty}
            size='large'
          >
            {saving
              ? 'Saving...'
              : isDirty
                ? `Save ${changedFields.length} Change${changedFields.length > 1 ? 's' : ''}`
                : 'No Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      <AvatarSelector
        open={isAvatarSelectorOpen}
        onClose={() => setIsAvatarSelectorOpen(false)}
        onSelect={handleAvatarSelect}
        currentAvatar={
          typeof avatar === 'string'
            ? avatar
            : avatar && typeof avatar === 'object'
              ? JSON.stringify(avatar)
              : null
        }
      />
    </>
  )
}
