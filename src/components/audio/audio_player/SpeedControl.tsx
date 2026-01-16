import React, {
  FC,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef
} from 'react'
import {
  Stack,
  Typography,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Chip,
  ListSubheader,
  Divider
} from '@mui/material'
import {
  Speed as SpeedIcon,
  GetApp as DownloadIcon,
  MoreVert as MoreIcon,
  Autorenew as GenerateIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material'
import { useAudioApi, useResources, useWebSocket } from 'hooks'
import { ResourceManifest, AudioConfig } from '@fretstop/types'

interface SpeedOption {
  label: string
  value: number
  multiplier: number
}

const SPEED_OPTIONS: SpeedOption[] = [
  { label: '25%', value: 0.25, multiplier: 0.25 },
  { label: '50%', value: 0.5, multiplier: 0.5 },
  { label: '75%', value: 0.75, multiplier: 0.75 },
  { label: '100%', value: 1.0, multiplier: 1.0 }
]

interface SpeedControlProps {
  audioId: number
  currentSpeed: number
  onSpeedChange: (speed: number) => void
  disabled?: boolean
}

export const SpeedControl: FC<SpeedControlProps> = React.memo(
  ({ audioId, currentSpeed, onSpeedChange, disabled = false }) => {
    const { getAudioResourceWithChildren, generateSpeedVariations } =
      useAudioApi()

    const { deleteResource, getDownloadUrl } = useResources()
    const [availableSpeeds, setAvailableSpeeds] = useState<Set<number>>(
      new Set([1.0])
    )
    const [speedResources, setSpeedResources] = useState<
      Map<number, ResourceManifest<AudioConfig>>
    >(new Map())
    const [generatingSpeeds, setGeneratingSpeeds] = useState<Set<number>>(
      new Set()
    )
    const [pendingJobId, setPendingJobId] = useState<string | null>(null)
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
    const [loading, setLoading] = useState(false)

    // Track the last loaded audioId to prevent duplicate loads
    const lastLoadedAudioIdRef = useRef<number | null>(null)

    // Keep stable references to hook functions to break dependency loop
    const getAudioResourceWithChildrenRef = useRef(getAudioResourceWithChildren)
    const generateSpeedVariationsRef = useRef(generateSpeedVariations)

    useEffect(() => {
      getAudioResourceWithChildrenRef.current = getAudioResourceWithChildren
      generateSpeedVariationsRef.current = generateSpeedVariations
    }, [getAudioResourceWithChildren, generateSpeedVariations])

    // Load available speed variations using stable ref
    const loadSpeedVariations = useCallback(async () => {
      // Prevent duplicate loads for the same audioId
      if (lastLoadedAudioIdRef.current === audioId) {
        console.log(
          '[SpeedControl] Skipping duplicate load for audioId:',
          audioId
        )
        return
      }

      console.log(
        '[SpeedControl] Loading speed variations for audioId:',
        audioId
      )
      try {
        setLoading(true)
        const { resource, children } =
          await getAudioResourceWithChildrenRef.current(audioId)

        console.log('[SpeedControl] Loaded resource with children:', {
          resourceId: resource.id,
          childrenCount: children.length,
          children: children.map(c => ({
            id: c.id,
            name: c.name,
            speedMultiplier: c.config?.speedMultiplier
          }))
        })

        const speeds = new Set<number>([1.0]) // Always have 100%
        const resourceMap = new Map<number, ResourceManifest<AudioConfig>>()

        // Map parent resource to 100% speed
        resourceMap.set(1.0, resource)

        // Check children for speed variations
        children.forEach(child => {
          const speedMultiplier = child.config?.speedMultiplier
          if (speedMultiplier !== undefined) {
            console.log(
              '[SpeedControl] Found speed variation:',
              speedMultiplier
            )
            speeds.add(speedMultiplier)
            resourceMap.set(speedMultiplier, child)
          }
        })

        console.log('[SpeedControl] Available speeds:', Array.from(speeds))
        setAvailableSpeeds(speeds)
        setSpeedResources(resourceMap)

        // Mark this audioId as loaded
        lastLoadedAudioIdRef.current = audioId
      } catch (error) {
        console.error('[SpeedControl] Failed to load speed variations:', error)
      } finally {
        setLoading(false)
      }
    }, [audioId])

    // Reset loaded audioId when audioId changes
    useEffect(() => {
      lastLoadedAudioIdRef.current = null
      loadSpeedVariations()
    }, [audioId, loadSpeedVariations])

    // WebSocket handler for job completion
    const handleJobUpdate = useCallback(
      (job: any, _resource?: any) => {
        console.log('[SpeedControl] WebSocket job update received:', {
          receivedJobId: job.jobId,
          pendingJobId,
          status: job.status,
          operation: job.operation,
          matches: job.jobId === pendingJobId
        })

        if (job.jobId === pendingJobId && job.status === 'COMPLETED') {
          console.log(
            '[SpeedControl] Speed variation job completed, reloading speeds'
          )
          setPendingJobId(null)
          setGeneratingSpeeds(new Set())
          // Reload speed variations to get the new ones
          loadSpeedVariations()
            .then(() => {
              console.log(
                '[SpeedControl] Speed variations reloaded successfully'
              )
            })
            .catch(err => {
              console.error(
                '[SpeedControl] Failed to reload speed variations:',
                err
              )
            })
        } else if (job.jobId === pendingJobId && job.status === 'FAILED') {
          console.error(
            '[SpeedControl] Speed variation job failed:',
            job.errorMessage
          )
          setPendingJobId(null)
          setGeneratingSpeeds(new Set())
        }
      },
      [pendingJobId, loadSpeedVariations]
    )

    // Setup websocket
    useWebSocket({
      onJobUpdate: handleJobUpdate
    })

    // Generate missing speeds
    const handleGenerateSpeed = useCallback(
      async (speed: number) => {
        console.log(
          `[SpeedControl] Generating ${speed * 100}% speed variation for audioId:`,
          audioId
        )
        try {
          setGeneratingSpeeds(prev => new Set(prev).add(speed))
          const { jobId } = await generateSpeedVariationsRef.current(audioId, [
            speed
          ])
          setPendingJobId(jobId)
          console.log(
            `[SpeedControl] Job created successfully, jobId: ${jobId}`
          )
        } catch (error) {
          console.error(
            `[SpeedControl] Failed to generate ${speed * 100}% speed:`,
            error
          )
          setGeneratingSpeeds(prev => {
            const newSet = new Set(prev)
            newSet.delete(speed)
            return newSet
          })
        }
      },
      [audioId]
    )

    // Generate all missing speeds
    const handleGenerateAllSpeeds = useCallback(async () => {
      const missingSpeeds = SPEED_OPTIONS.filter(
        opt => opt.value !== 1.0 && !availableSpeeds.has(opt.value)
      ).map(opt => opt.value)

      if (missingSpeeds.length === 0) {
        return
      }

      try {
        missingSpeeds.forEach(speed => {
          setGeneratingSpeeds(prev => new Set(prev).add(speed))
        })

        const { jobId } = await generateSpeedVariationsRef.current(
          audioId,
          missingSpeeds
        )
        setPendingJobId(jobId)
        console.log(
          `Generating speeds: ${missingSpeeds.map(s => s * 100).join(', ')}%, jobId: ${jobId}`
        )
      } catch (error) {
        console.error('Failed to generate speeds:', error)
        setGeneratingSpeeds(new Set())
      }
    }, [audioId, availableSpeeds])

    // Download a specific speed
    const handleDownloadSpeed = useCallback(
      async (speed: number) => {
        try {
          const resource = speedResources.get(speed)
          if (!resource?.config?.s3Key) {
            console.error(`No resource found for ${speed * 100}% speed`)
            return
          }

          const downloadUrl = await getDownloadUrl(resource.config.s3Key)
          const link = document.createElement('a')
          link.href = downloadUrl
          link.download = `${resource.name || 'audio'}.mp3`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        } catch (error) {
          console.error(`Failed to download ${speed * 100}% speed:`, error)
        }
      },
      [speedResources, getDownloadUrl]
    )

    // Download all available speeds (except 100%)
    const handleDownloadAllSpeeds = useCallback(async () => {
      const speedsToDownload = Array.from(availableSpeeds).filter(
        s => s !== 1.0
      )

      for (const speed of speedsToDownload) {
        await handleDownloadSpeed(speed)
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500))
      }
    }, [availableSpeeds, handleDownloadSpeed])

    // Regenerate a specific speed
    const handleRegenerateSpeed = useCallback(
      async (speed: number) => {
        console.log(
          `[SpeedControl] Regenerating ${speed * 100}% speed variation for audioId:`,
          audioId
        )
        try {
          const resource = speedResources.get(speed)
          if (!resource) {
            console.error(`No resource found for ${speed * 100}% speed`)
            return
          }

          // Delete the existing resource
          await deleteResource({
            id: resource.id
          })
          console.log(`[SpeedControl] Deleted resource ${resource.id}`)

          // Remove from available speeds temporarily
          setAvailableSpeeds(prev => {
            const newSet = new Set(prev)
            newSet.delete(speed)
            return newSet
          })
          setSpeedResources(prev => {
            const newMap = new Map(prev)
            newMap.delete(speed)
            return newMap
          })

          // Generate new speed variation
          setGeneratingSpeeds(prev => new Set(prev).add(speed))
          const { jobId } = await generateSpeedVariations(audioId, [speed])
          setPendingJobId(jobId)
          console.log(
            `[SpeedControl] Regeneration job created successfully, jobId: ${jobId}`
          )
        } catch (error) {
          console.error(
            `[SpeedControl] Failed to regenerate ${speed * 100}% speed:`,
            error
          )
          setGeneratingSpeeds(prev => {
            const newSet = new Set(prev)
            newSet.delete(speed)
            return newSet
          })
          // Reload to restore state
          loadSpeedVariations()
        }
      },
      [
        audioId,
        speedResources,
        deleteResource,
        generateSpeedVariations,
        loadSpeedVariations
      ]
    )

    const hasAnyGeneratedSpeeds = useMemo(() => {
      return Array.from(availableSpeeds).some(s => s !== 1.0)
    }, [availableSpeeds])

    return (
      <Stack
        direction='row'
        spacing={2}
        alignItems='center'
        sx={{ width: '100%' }}
      >
        <SpeedIcon />
        <Typography variant='body2' sx={{ minWidth: 50 }}>
          Speed:
        </Typography>

        {/* Speed Selection Buttons */}
        <Stack direction='row' spacing={1} sx={{ flex: 1 }}>
          {SPEED_OPTIONS.map(option => {
            const isAvailable = availableSpeeds.has(option.value)
            const isGenerating = generatingSpeeds.has(option.value)
            const isSelected = Math.abs(currentSpeed - option.value) < 0.01

            return (
              <Tooltip
                key={option.value}
                title={
                  !isAvailable
                    ? `Generate ${option.label} speed version`
                    : `Play at ${option.label} speed`
                }
              >
                <span>
                  <Button
                    variant={isSelected ? 'contained' : 'outlined'}
                    size='small'
                    disabled={disabled || isGenerating}
                    onClick={() => {
                      if (isAvailable) {
                        onSpeedChange(option.value)
                      } else {
                        handleGenerateSpeed(option.value)
                      }
                    }}
                    sx={{
                      minWidth: 60,
                      position: 'relative'
                    }}
                    startIcon={
                      isGenerating ? (
                        <CircularProgress size={16} />
                      ) : !isAvailable ? (
                        <GenerateIcon fontSize='small' />
                      ) : undefined
                    }
                  >
                    {option.label}
                  </Button>
                </span>
              </Tooltip>
            )
          })}
        </Stack>

        {/* Generation Status Chip */}
        {loading && (
          <Chip
            label='Loading...'
            size='small'
            icon={<CircularProgress size={16} />}
          />
        )}
        {pendingJobId && !loading && (
          <Chip
            label='Generating...'
            size='small'
            color='primary'
            icon={<CircularProgress size={16} />}
          />
        )}

        {/* Actions Menu */}
        <IconButton
          size='small'
          onClick={e => setMenuAnchor(e.currentTarget)}
          disabled={disabled}
        >
          <MoreIcon />
        </IconButton>

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
        >
          <MenuItem
            onClick={() => {
              handleGenerateAllSpeeds()
              setMenuAnchor(null)
            }}
            disabled={
              SPEED_OPTIONS.filter(
                opt => opt.value !== 1.0 && !availableSpeeds.has(opt.value)
              ).length === 0 || pendingJobId !== null
            }
          >
            <GenerateIcon fontSize='small' sx={{ mr: 1 }} />
            Generate All Speeds
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleDownloadAllSpeeds()
              setMenuAnchor(null)
            }}
            disabled={!hasAnyGeneratedSpeeds}
          >
            <DownloadIcon fontSize='small' sx={{ mr: 1 }} />
            Download All Speeds
          </MenuItem>

          {/* Regenerate section - only show if there are generated speeds */}
          {hasAnyGeneratedSpeeds && (
            <>
              <Divider sx={{ my: 1 }} />
              <ListSubheader sx={{ lineHeight: '32px' }}>
                Regenerate Speed
              </ListSubheader>
              {SPEED_OPTIONS.filter(
                opt => opt.value !== 1.0 && availableSpeeds.has(opt.value)
              ).map(option => (
                <MenuItem
                  key={`regenerate-${option.value}`}
                  onClick={() => {
                    handleRegenerateSpeed(option.value)
                    setMenuAnchor(null)
                  }}
                  disabled={pendingJobId !== null}
                  sx={{ pl: 3 }}
                >
                  <RefreshIcon fontSize='small' sx={{ mr: 1 }} />
                  Regenerate {option.label}
                </MenuItem>
              ))}
            </>
          )}
        </Menu>
      </Stack>
    )
  }
)
