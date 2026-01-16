import React, { useState, useRef, useEffect } from 'react'
import {
  Box,
  Grid,
  Avatar as MuiAvatar,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tabs,
  Tab,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'

import {
  Add as AddIcon,
  Upload as UploadIcon,
  Close as CloseIcon
} from '@mui/icons-material'

import { Avatar } from './Avatar'
import { resizeImageForAvatar, formatFileSize } from 'utils'
import { useS3Upload } from 'hooks'
import { AvatarStyle } from 'types'

// Music-themed avatar configurations using Dicebear styles
const MUSIC_AVATARS = [
  {
    id: 'guitar-1',
    seed: 'guitar-master',
    style: 'avataaars' as AvatarStyle,
    name: 'Guitar Master',
    options: {
      backgroundColor: ['b6e3f4'],
      mouth: ['smile'],
      eyes: ['happy'],
      hair: ['long'],
      hairColor: ['auburn']
    }
  },
  {
    id: 'piano-1',
    seed: 'piano-player',
    style: 'avataaars' as AvatarStyle,
    name: 'Piano Player',
    options: {
      backgroundColor: ['c0aede'],
      mouth: ['smile'],
      eyes: ['wink'],
      hair: ['short'],
      hairColor: ['black']
    }
  },
  {
    id: 'music-1',
    seed: 'music-lover',
    style: 'personas' as AvatarStyle,
    name: 'Music Lover',
    options: {
      backgroundColor: ['ffdfbf']
    }
  },
  {
    id: 'rock-1',
    seed: 'rock-star',
    style: 'avataaars' as AvatarStyle,
    name: 'Rock Star',
    options: {
      backgroundColor: ['d1d4f9'],
      mouth: ['laughing'],
      eyes: ['happy'],
      hair: ['long'],
      hairColor: ['blonde']
    }
  },
  {
    id: 'jazz-1',
    seed: 'jazz-musician',
    style: 'personas' as AvatarStyle,
    name: 'Jazz Musician',
    options: {
      backgroundColor: ['b6e3f4']
    }
  },
  {
    id: 'classical-1',
    seed: 'classical-artist',
    style: 'avataaars' as AvatarStyle,
    name: 'Classical Artist',
    options: {
      backgroundColor: ['c0aede'],
      mouth: ['smile'],
      eyes: ['happy'],
      hair: ['short'],
      hairColor: ['brown']
    }
  },
  {
    id: 'electronic-1',
    seed: 'electronic-producer',
    style: 'bottts' as AvatarStyle,
    name: 'Electronic Producer',
    options: {
      backgroundColor: ['ffdfbf'],
      top: ['antenna'],
      faceColor: ['ffdbac']
    }
  },
  {
    id: 'folk-1',
    seed: 'folk-singer',
    style: 'avataaars' as AvatarStyle,
    name: 'Folk Singer',
    options: {
      backgroundColor: ['d1d4f9'],
      mouth: ['smile'],
      eyes: ['wink'],
      hair: ['long'],
      hairColor: ['auburn']
    }
  },
  {
    id: 'blues-1',
    seed: 'blues-artist',
    style: 'personas' as AvatarStyle,
    name: 'Blues Artist',
    options: {
      backgroundColor: ['b6e3f4']
    }
  },
  {
    id: 'pop-1',
    seed: 'pop-star',
    style: 'avataaars' as AvatarStyle,
    name: 'Pop Star',
    options: {
      backgroundColor: ['c0aede'],
      mouth: ['laughing'],
      eyes: ['happy'],
      hair: ['long'],
      hairColor: ['blonde']
    }
  },
  {
    id: 'indie-1',
    seed: 'indie-artist',
    style: 'micah' as AvatarStyle,
    name: 'Indie Artist',
    options: {
      backgroundColor: ['ffdfbf']
    }
  },
  {
    id: 'metal-1',
    seed: 'metal-head',
    style: 'avataaars' as AvatarStyle,
    name: 'Metal Head',
    options: {
      backgroundColor: ['d1d4f9'],
      mouth: ['smile'],
      eyes: ['happy'],
      hair: ['long'],
      hairColor: ['black']
    }
  }
]

// Predefined Lorelei faces with specific combinations
const LORELEI_FACES = [
  {
    id: 'lorelei-1',
    name: 'Classic Beauty',
    options: {
      backgroundColor: ['ffdfbf'],
      head: ['variant01'],
      hair: ['variant48'],
      hairColor: ['a55728']
    }
  },
  {
    id: 'lorelei-2',
    name: 'Blonde Bombshell',
    options: {
      backgroundColor: ['b6e3f4'],
      head: ['variant02'],
      hair: ['variant44'],
      hairColor: ['d6b370']
    }
  },
  {
    id: 'lorelei-3',
    name: 'Dark Mystery',
    options: {
      backgroundColor: ['d1d4f9'],
      head: ['variant03'],
      hair: ['variant39'],
      hairColor: ['4a312c']
    }
  },
  {
    id: 'lorelei-4',
    name: 'Redhead Charm',
    options: {
      backgroundColor: ['ffd5dc'],
      head: ['variant04'],
      hair: ['variant34'],
      hairColor: ['f59797']
    }
  },
  {
    id: 'lorelei-5',
    name: 'Platinum Elegance',
    options: {
      backgroundColor: ['e8d5ff'],
      head: ['variant01'],
      hair: ['variant29'],
      hairColor: ['fffaf2']
    }
  },
  {
    id: 'lorelei-6',
    name: 'Pixie Cut',
    options: {
      backgroundColor: ['d4f0fd'],
      head: ['variant02'],
      hair: ['variant24'],
      hairColor: ['b58143']
    }
  },
  {
    id: 'lorelei-7',
    name: 'Curly Locks',
    options: {
      backgroundColor: ['ffecd1'],
      head: ['variant03'],
      hair: ['variant19'],
      hairColor: ['724133']
    }
  },
  {
    id: 'lorelei-8',
    name: 'Long Waves',
    options: {
      backgroundColor: ['c0aede'],
      head: ['variant04'],
      hair: ['variant14'],
      hairColor: ['2c1b18']
    }
  },
  {
    id: 'lorelei-9',
    name: 'Short Bob',
    options: {
      backgroundColor: ['ffdfbf'],
      head: ['variant01'],
      hair: ['variant09'],
      hairColor: ['e6e6e6']
    }
  },
  {
    id: 'lorelei-10',
    name: 'Braided Beauty',
    options: {
      backgroundColor: ['b6e3f4'],
      head: ['variant02'],
      hair: ['variant04'],
      hairColor: ['ffb6b6']
    }
  },
  {
    id: 'lorelei-11',
    name: 'Messy Bun',
    options: {
      backgroundColor: ['d1d4f9'],
      head: ['variant03'],
      hair: ['variant01'],
      hairColor: ['a55728']
    }
  },
  {
    id: 'lorelei-12',
    name: 'Side Swept',
    options: {
      backgroundColor: ['ffd5dc'],
      head: ['variant04'],
      hair: ['variant37'],
      hairColor: ['d6b370']
    }
  }
]

// Available customization options for different avatar styles
const CUSTOMIZATION_OPTIONS: Record<
  AvatarStyle,
  Record<string, Array<{ value: string; label: string }>>
> = {
  avataaars: {
    backgroundColor: [
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'd1d4f9', label: 'Light Indigo' },
      { value: 'ffd5dc', label: 'Light Pink' },
      { value: 'd4f0fd', label: 'Sky Blue' },
      { value: 'ffecd1', label: 'Cream' },
      { value: 'e8d5ff', label: 'Lavender' }
    ],
    mouth: [
      { value: 'smile', label: 'Smile' },
      { value: 'laughing', label: 'Laughing' },
      { value: 'tongue', label: 'Tongue' },
      { value: 'concerned', label: 'Concerned' },
      { value: 'disbelief', label: 'Disbelief' },
      { value: 'sad', label: 'Sad' },
      { value: 'serious', label: 'Serious' }
    ],
    eyes: [
      { value: 'happy', label: 'Happy' },
      { value: 'wink', label: 'Wink' },
      { value: 'sleepy', label: 'Sleepy' },
      { value: 'dizzy', label: 'Dizzy' },
      { value: 'eyeRoll', label: 'Eye Roll' },
      { value: 'closed', label: 'Closed' },
      { value: 'cry', label: 'Cry' }
    ],
    top: [
      { value: 'longButNotTooLong', label: 'Long Hair' },
      { value: 'shortCurly', label: 'Short Curly' },
      { value: 'shortFlat', label: 'Short Flat' },
      { value: 'shortRound', label: 'Short Round' },
      { value: 'shortWaved', label: 'Short Waved' },
      { value: 'sides', label: 'Sides' },
      { value: 'theCaesar', label: 'Caesar' },
      { value: 'theCaesarAndSidePart', label: 'Caesar Side Part' },
      { value: 'bigHair', label: 'Big Hair' },
      { value: 'bob', label: 'Bob' },
      { value: 'bun', label: 'Bun' },
      { value: 'curly', label: 'Curly' },
      { value: 'curvy', label: 'Curvy' },
      { value: 'dreads', label: 'Dreads' },
      { value: 'dreads01', label: 'Dreads 1' },
      { value: 'dreads02', label: 'Dreads 2' },
      { value: 'frida', label: 'Frida' },
      { value: 'fro', label: 'Fro' },
      { value: 'froBand', label: 'Fro Band' },
      { value: 'frizzle', label: 'Frizzle' },
      { value: 'hat', label: 'Hat' },
      { value: 'hijab', label: 'Hijab' },
      { value: 'miaWallace', label: 'Mia Wallace' },
      { value: 'shaggy', label: 'Shaggy' },
      { value: 'shaggyMullet', label: 'Shaggy Mullet' },
      { value: 'shavedSides', label: 'Shaved Sides' },
      { value: 'straight01', label: 'Straight 1' },
      { value: 'straight02', label: 'Straight 2' },
      { value: 'straightAndStrand', label: 'Straight and Strand' },
      { value: 'turban', label: 'Turban' },
      { value: 'winterHat1', label: 'Winter Hat 1' },
      { value: 'winterHat02', label: 'Winter Hat 2' },
      { value: 'winterHat03', label: 'Winter Hat 3' },
      { value: 'winterHat04', label: 'Winter Hat 4' }
    ],
    hairColor: [
      { value: 'a55728', label: 'Brown' },
      { value: '2c1b18', label: 'Dark Brown' },
      { value: 'b58143', label: 'Blonde' },
      { value: 'd6b370', label: 'Light Blonde' },
      { value: '724133', label: 'Auburn' },
      { value: '4a312c', label: 'Black' },
      { value: 'f59797', label: 'Red' },
      { value: 'ecdcbf', label: 'Platinum' },
      { value: 'c93305', label: 'Orange' },
      { value: 'e8e1e1', label: 'Silver' }
    ]
  },
  personas: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' },
      { value: 'ffd5dc', label: 'Light Pink' },
      { value: 'd4f0fd', label: 'Sky Blue' },
      { value: 'ffecd1', label: 'Cream' },
      { value: 'e8d5ff', label: 'Lavender' }
    ]
  },
  bottts: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ],
    top: [
      { value: 'antenna', label: 'Antenna' },
      { value: 'antenna02', label: 'Antenna 2' },
      { value: 'antenna03', label: 'Antenna 3' },
      { value: 'antenna04', label: 'Antenna 4' },
      { value: 'antenna05', label: 'Antenna 5' },
      { value: 'antenna06', label: 'Antenna 6' },
      { value: 'antenna07', label: 'Antenna 7' },
      { value: 'antenna08', label: 'Antenna 8' },
      { value: 'antenna09', label: 'Antenna 9' },
      { value: 'antenna10', label: 'Antenna 10' }
    ],
    faceColor: [
      { value: 'ffdbac', label: 'Light Skin' },
      { value: 'f1c27d', label: 'Medium Skin' },
      { value: 'e0ac69', label: 'Dark Skin' },
      { value: 'c68642', label: 'Darker Skin' },
      { value: '8d5524', label: 'Darkest Skin' }
    ]
  },
  micah: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ]
  },
  lorelei: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' },
      { value: 'ffd5dc', label: 'Light Pink' },
      { value: 'd4f0fd', label: 'Sky Blue' },
      { value: 'ffecd1', label: 'Cream' },
      { value: 'e8d5ff', label: 'Lavender' }
    ],
    head: [
      { value: 'variant01', label: 'Head 1' },
      { value: 'variant02', label: 'Head 2' },
      { value: 'variant03', label: 'Head 3' },
      { value: 'variant04', label: 'Head 4' }
    ],
    hair: Array.from({ length: 48 }, (_, i) => ({
      value: `variant${String(48 - i).padStart(2, '0')}`,
      label: `Hair ${48 - i}`
    })),
    hairColor: [
      { value: 'a55728', label: 'Brown' },
      { value: '2c1b18', label: 'Dark Brown' },
      { value: 'b58143', label: 'Blonde' },
      { value: 'd6b370', label: 'Light Blonde' },
      { value: '724133', label: 'Auburn' },
      { value: '4a312c', label: 'Black' },
      { value: 'fffaf2', label: 'Platinum' },
      { value: 'ffb6b6', label: 'Pink' },
      { value: 'e6e6e6', label: 'Silver' },
      { value: 'f59797', label: 'Red' }
    ]
  },
  thumbs: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' },
      { value: 'ffd5dc', label: 'Light Pink' },
      { value: 'd4f0fd', label: 'Sky Blue' },
      { value: 'ffecd1', label: 'Cream' },
      { value: 'e8d5ff', label: 'Lavender' }
    ]
  },
  identicon: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ]
  },
  initials: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ]
  },
  miniavs: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ]
  },
  shapes: {
    backgroundColor: [
      { value: 'ffdfbf', label: 'Light Orange' },
      { value: 'b6e3f4', label: 'Light Blue' },
      { value: 'c0aede', label: 'Light Purple' },
      { value: 'd1d4f9', label: 'Light Indigo' }
    ]
  }
}

// Available avatar styles with descriptions
const AVATAR_STYLES = [
  {
    value: 'avataaars',
    label: 'Avataaars',
    description: 'Human-like characters with facial features'
  },
  {
    value: 'personas',
    label: 'Personas',
    description: 'Simple, colorful human avatars'
  },
  {
    value: 'bottts',
    label: 'Bottts',
    description: 'Robot characters with various accessories'
  },
  {
    value: 'micah',
    label: 'Micah',
    description: 'Minimalist geometric characters'
  },
  {
    value: 'lorelei',
    label: 'Lorelei',
    description: 'Fantasy-style characters with hair options'
  },
  { value: 'thumbs', label: 'Thumbs', description: 'Thumb-like characters' },
  {
    value: 'identicon',
    label: 'Identicon',
    description: 'Geometric patterns based on seed'
  },
  {
    value: 'initials',
    label: 'Initials',
    description: 'Simple initials-based avatars'
  },
  { value: 'miniavs', label: 'Miniavs', description: 'Tiny, cute characters' },
  {
    value: 'shapes',
    label: 'Shapes',
    description: 'Geometric shape-based avatars'
  }
]

interface AvatarSelectorProps {
  open: boolean
  onClose: () => void
  onSelect: (avatar: string) => void
  currentAvatar?: string | null
}

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`avatar-tabpanel-${index}`}
      aria-labelledby={`avatar-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  )
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  open,
  onClose,
  onSelect,
  currentAvatar
}) => {
  const [tabValue, setTabValue] = useState(0)
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(
    currentAvatar || null
  )
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadPreview, setUploadPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { upload } = useS3Upload()

  // Customization state
  const [customStyle, setCustomStyle] = useState<AvatarStyle>('avataaars')
  const [customSeed, setCustomSeed] = useState('custom-avatar')
  const [customOptions, setCustomOptions] = useState<Record<string, any>>({
    backgroundColor: ['b6e3f4'],
    mouth: ['smile'],
    eyes: ['happy'],
    top: ['longButNotTooLong'],
    hairColor: ['a55728']
  })

  // Hover preview state
  const [hoverStyle, setHoverStyle] = useState<AvatarStyle | null>(null)

  // Lorelei face selection state
  const [selectedLoreleiFace, setSelectedLoreleiFace] = useState<string | null>(
    null
  )

  // Initialize component state from currentAvatar prop when dialog opens
  useEffect(() => {
    if (open && currentAvatar) {
      try {
        // Try to parse as JSON first (for complete config objects)
        const parsedAvatar = JSON.parse(currentAvatar)

        if (parsedAvatar && typeof parsedAvatar === 'object') {
          // Handle complete avatar configuration objects
          if (parsedAvatar.id && parsedAvatar.id !== 'custom') {
            // Pre-designed avatar - find it in MUSIC_AVATARS
            const foundAvatar = MUSIC_AVATARS.find(
              avatar => avatar.id === parsedAvatar.id
            )
            if (foundAvatar) {
              setSelectedAvatar(parsedAvatar.id)
              setTabValue(0) // Music Avatars tab
              // CRITICAL FIX: Also set customization state to match the pre-designed avatar
              setCustomStyle(foundAvatar.style)
              setCustomSeed(foundAvatar.seed)
              setCustomOptions(foundAvatar.options)
            }
          } else if (parsedAvatar.id === 'custom') {
            // Custom avatar - set up customization state
            setSelectedAvatar(null)
            setTabValue(2) // Customize tab
            setCustomStyle(parsedAvatar.style || 'avataaars')
            setCustomSeed(parsedAvatar.seed || 'custom-avatar')
            setCustomOptions(parsedAvatar.options || {})
          }
        }
      } catch {
        // If parsing fails, treat as a simple string (legacy format)
        if (currentAvatar.startsWith('s3:')) {
          // S3 uploaded avatar
          setSelectedAvatar(currentAvatar)
          setTabValue(1) // Upload Custom tab
        } else {
          // Try to find by ID in MUSIC_AVATARS
          const foundAvatar = MUSIC_AVATARS.find(
            avatar => avatar.id === currentAvatar
          )
          if (foundAvatar) {
            setSelectedAvatar(currentAvatar)
            setTabValue(0) // Music Avatars tab
            // CRITICAL FIX: Also set customization state to match the pre-designed avatar
            setCustomStyle(foundAvatar.style)
            setCustomSeed(foundAvatar.seed)
            setCustomOptions(foundAvatar.options)
          }
        }
      }
    } else if (!open) {
      // Reset state when dialog closes
      setSelectedAvatar(null)
      setTabValue(0)
      setUploadedFile(null)
      setUploadPreview(null)
      setUploadError(null)
      setHoverStyle(null)
      setSelectedLoreleiFace(null)
    }
  }, [open, currentAvatar])

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    console.log('AvatarSelector: Tab change:', {
      from: tabValue,
      to: newValue,
      selectedAvatar
    })
    setTabValue(newValue)

    // CRITICAL FIX: Ensure customization state is synchronized when switching to Customize tab
    if (newValue === 2 && selectedAvatar && !selectedAvatar.startsWith('s3:')) {
      // If switching to Customize tab and we have a pre-designed avatar selected,
      // ensure the customization state matches the selected avatar
      const foundAvatar = MUSIC_AVATARS.find(
        avatar => avatar.id === selectedAvatar
      )
      if (foundAvatar) {
        console.log(
          'AvatarSelector: Syncing customization state on tab change:',
          foundAvatar
        )
        setCustomStyle(foundAvatar.style)
        setCustomSeed(foundAvatar.seed)
        setCustomOptions(foundAvatar.options)
        setSelectedLoreleiFace(null) // Reset Lorelei face selection
      }
    }
  }

  const handleAvatarSelect = (avatarId: string) => {
    console.log('AvatarSelector: Selecting pre-designed avatar:', avatarId)
    setSelectedAvatar(avatarId)
    setUploadedFile(null)
    setUploadPreview(null)

    // CRITICAL FIX: Also update customization state to match the selected pre-designed avatar
    const foundAvatar = MUSIC_AVATARS.find(avatar => avatar.id === avatarId)
    if (foundAvatar) {
      console.log(
        'AvatarSelector: Syncing customization state with:',
        foundAvatar
      )
      setCustomStyle(foundAvatar.style)
      setCustomSeed(foundAvatar.seed)
      setCustomOptions(foundAvatar.options)
    }
  }

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setUploadError('Please select an image file')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setUploadError('File size must be less than 5MB')
        return
      }

      setUploadError(null)
      setUploading(true)

      try {
        // Resize the image for avatar use (max 200px, 80% quality)
        const resizedFile = await resizeImageForAvatar(file, 200, 0.8)

        // Show size reduction info if significant
        const originalSize = formatFileSize(file.size)
        const resizedSize = formatFileSize(resizedFile.size)
        const sizeReduction = (
          ((file.size - resizedFile.size) / file.size) *
          100
        ).toFixed(1)

        if (file.size > resizedFile.size * 1.5) {
          // If size was reduced by more than 33%
          console.log(
            `Image resized: ${originalSize} → ${resizedSize} (${sizeReduction}% reduction)`
          )
        }

        console.log('Starting avatar upload to S3:', {
          name: resizedFile.name,
          size: resizedFile.size,
          type: resizedFile.type
        })

        // Upload directly to S3 and get the S3 key
        const uploadResult = await upload(resizedFile)

        console.log('Avatar upload completed:', uploadResult)

        // Store the S3 key and URL for the uploaded avatar
        setUploadedFile(null) // Clear the file since we now have S3 data
        setSelectedAvatar(`s3:${uploadResult.s3Key}`) // Use s3: prefix to indicate S3 upload
        setUploadPreview(uploadResult.url || null) // Use the presigned URL for preview
      } catch (error) {
        console.error('Failed to upload avatar file:', error)
        setUploadError('Failed to upload image. Please try again.')
      } finally {
        setUploading(false)
      }
    }
  }

  const handleCustomOptionChange = (option: string, value: string) => {
    // CRITICAL FIX: Mark as custom avatar when user modifies any option
    console.log('AvatarSelector: Custom option change - marking as custom:', {
      option,
      value
    })
    setSelectedAvatar(null)

    setCustomOptions(prev => ({
      ...prev,
      [option]: [value]
    }))
  }

  const handleLoreleiFaceSelect = (faceId: string) => {
    // CRITICAL FIX: Mark as custom avatar when user selects a face
    console.log(
      'AvatarSelector: Lorelei face selection - marking as custom:',
      faceId
    )
    setSelectedAvatar(null)

    const face = LORELEI_FACES.find(f => f.id === faceId)
    if (face) {
      setSelectedLoreleiFace(faceId)
      setCustomOptions(face.options)
    }
  }

  const handleCustomStyleChange = (style: AvatarStyle) => {
    // CRITICAL FIX: Mark as custom avatar when user changes style
    console.log(
      'AvatarSelector: Custom style change - marking as custom:',
      style
    )
    setSelectedAvatar(null)

    setCustomStyle(style)
    setSelectedLoreleiFace(null) // Reset Lorelei face selection when switching styles

    // Get available options for the new style
    const availableOptions = CUSTOMIZATION_OPTIONS[style] || {}

    // Set default options for the new style
    const defaultOptions: Record<string, any> = {}
    switch (style) {
      case 'avataaars':
        defaultOptions.backgroundColor = ['b6e3f4']
        defaultOptions.mouth = ['smile']
        defaultOptions.eyes = ['happy']
        defaultOptions.top = ['longButNotTooLong']
        defaultOptions.hairColor = ['a55728']
        break
      case 'personas':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'bottts':
        defaultOptions.backgroundColor = ['ffdfbf']
        defaultOptions.top = ['antenna']
        defaultOptions.faceColor = ['ffdbac']
        break
      case 'micah':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'lorelei':
        defaultOptions.backgroundColor = ['ffdfbf']
        defaultOptions.head = ['variant01']
        defaultOptions.hair = ['variant48']
        defaultOptions.hairColor = ['a55728']
        break
      case 'thumbs':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'identicon':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'initials':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'miniavs':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      case 'shapes':
        defaultOptions.backgroundColor = ['ffdfbf']
        break
      default:
        defaultOptions.backgroundColor = ['ffdfbf']
    }

    // Set all available options with defaults where available
    const filteredOptions: Record<string, any> = {}
    for (const key of Object.keys(availableOptions)) {
      filteredOptions[key] = defaultOptions[key] || [
        availableOptions[key][0]?.value
      ]
    }
    setCustomOptions(filteredOptions)
  }

  const handleConfirm = () => {
    // CRITICAL FIX: Add debugging to understand the current state
    console.log('AvatarSelector handleConfirm - Current state:', {
      selectedAvatar,
      tabValue,
      customStyle,
      customSeed,
      customOptions,
      hasUploadedFile: !!uploadedFile
    })

    if (selectedAvatar) {
      // For S3 uploads, selectedAvatar will have "s3:" prefix
      if (selectedAvatar.startsWith('s3:')) {
        console.log('AvatarSelector: Confirming S3 upload:', selectedAvatar)
        onSelect(selectedAvatar)
      } else {
        // For Dicebear avatars, always pass the complete configuration
        const avatarConfig = MUSIC_AVATARS.find(
          avatar => avatar.id === selectedAvatar
        )
        if (avatarConfig) {
          // Always return the complete configuration object
          console.log(
            'AvatarSelector: Confirming pre-designed avatar:',
            avatarConfig
          )
          onSelect(JSON.stringify(avatarConfig))
        } else {
          // Fallback for unknown avatar IDs - create a basic config
          const fallbackConfig = {
            id: selectedAvatar,
            seed: selectedAvatar,
            style: 'avataaars' as AvatarStyle,
            name: 'Custom Avatar',
            options: {
              backgroundColor: ['b6e3f4']
            }
          }
          console.log(
            'AvatarSelector: Confirming fallback avatar:',
            fallbackConfig
          )
          onSelect(JSON.stringify(fallbackConfig))
        }
      }
    } else {
      // CRITICAL FIX: Simplified logic - if selectedAvatar is null, it must be a custom avatar
      // Custom avatar - always return complete configuration
      const customConfig = {
        id: 'custom',
        seed: customSeed,
        style: customStyle,
        name: 'Custom Avatar',
        options: customOptions
      }
      console.log('AvatarSelector: Confirming custom avatar:', customConfig)
      onSelect(JSON.stringify(customConfig))
    }
    onClose()
  }

  const handleClose = () => {
    // CRITICAL FIX: Complete state reset when dialog closes
    setSelectedAvatar(currentAvatar || null)
    setTabValue(0)
    setUploadedFile(null)
    setUploadPreview(null)
    setUploadError(null)
    setHoverStyle(null)
    setSelectedLoreleiFace(null)

    // Reset customization state to defaults
    setCustomStyle('avataaars')
    setCustomSeed('custom-avatar')
    setCustomOptions({
      backgroundColor: ['b6e3f4'],
      mouth: ['smile'],
      eyes: ['happy'],
      top: ['longButNotTooLong'],
      hairColor: ['a55728']
    })

    onClose()
  }

  const getAvailableOptions = (style: AvatarStyle) => {
    return CUSTOMIZATION_OPTIONS[style] || {}
  }

  // Get the current preview style (hover or selected)
  const getPreviewStyle = () => {
    return hoverStyle || customStyle
  }

  // Get the current preview options (use hover style's options if hovering, otherwise use current options)
  const getPreviewOptions = () => {
    if (hoverStyle && hoverStyle !== customStyle) {
      // When hovering, use default options for the hovered style
      const defaultOptions: Record<string, any> = {}
      switch (hoverStyle) {
        case 'avataaars':
          defaultOptions.backgroundColor = ['b6e3f4']
          defaultOptions.mouth = ['smile']
          defaultOptions.eyes = ['happy']
          defaultOptions.top = ['longButNotTooLong']
          defaultOptions.hairColor = ['a55728']
          break
        case 'personas':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'bottts':
          defaultOptions.backgroundColor = ['ffdfbf']
          defaultOptions.top = ['antenna']
          defaultOptions.faceColor = ['ffdbac']
          break
        case 'micah':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'lorelei':
          defaultOptions.backgroundColor = ['ffdfbf']
          defaultOptions.hair = ['variant48']
          defaultOptions.hairColor = ['a55728']
          break
        case 'thumbs':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'identicon':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'initials':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'miniavs':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        case 'shapes':
          defaultOptions.backgroundColor = ['ffdfbf']
          break
        default:
          defaultOptions.backgroundColor = ['ffdfbf']
      }
      return defaultOptions
    }

    // For Lorelei with selected face, merge face options with custom changes
    if (customStyle === 'lorelei' && selectedLoreleiFace) {
      const face = LORELEI_FACES.find(f => f.id === selectedLoreleiFace)
      const faceOptions = face?.options || {}
      // Merge face options with any custom changes
      return { ...faceOptions, ...customOptions }
    }

    return customOptions
  }

  // Helper function to generate preview options for dropdown items
  const getPreviewOptionsForOption = (option: string, value: string) => {
    let baseOptions: Record<string, any> = {}

    if (customStyle === 'lorelei' && selectedLoreleiFace) {
      const face = LORELEI_FACES.find(f => f.id === selectedLoreleiFace)
      const faceOptions = face?.options || {}
      // Merge face options with custom changes, then apply the specific option
      baseOptions = { ...faceOptions, ...customOptions }
    } else {
      baseOptions = { ...customOptions }
    }

    baseOptions[option] = [value]
    return baseOptions
  }

  // Helper function to render dropdown item with preview
  const renderDropdownItem = (
    option: string,
    choice: { value: string; label: string }
  ) => {
    // Only show previews for certain options that have visual impact
    const showPreview = [
      'top',
      'hair',
      'hairColor',
      'eyes',
      'mouth',
      'faceColor',
      'backgroundColor'
    ].includes(option)

    if (showPreview) {
      return (
        <Box display='flex' alignItems='center' gap={2}>
          <Avatar
            seed={customSeed}
            avatarStyle={customStyle}
            size={24}
            options={getPreviewOptionsForOption(option, choice.value)}
          />
          <Typography variant='body2'>{choice.label}</Typography>
        </Box>
      )
    }

    return <Typography variant='body2'>{choice.label}</Typography>
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
      <DialogTitle>
        <Box display='flex' justifyContent='space-between' alignItems='center'>
          <Typography variant='h6'>Choose Your Avatar</Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label='avatar selection tabs'
          >
            <Tab label='Music Avatars' />
            <Tab label='Upload Custom' />
            <Tab label='Customize' />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            Choose from our collection of music and guitar-themed avatars:
          </Typography>

          <Grid container spacing={2}>
            {MUSIC_AVATARS.map(avatar => (
              <Grid
                key={avatar.id}
                sx={{ width: { xs: '50%', sm: '33%', md: '25%' } }}
              >
                <Paper
                  elevation={selectedAvatar === avatar.id ? 4 : 1}
                  sx={{
                    p: 1,
                    cursor: 'pointer',
                    border: selectedAvatar === avatar.id ? 2 : 1,
                    borderColor:
                      selectedAvatar === avatar.id ? 'primary.main' : 'divider',
                    '&:hover': {
                      elevation: 2,
                      borderColor: 'primary.main'
                    }
                  }}
                  onClick={() => handleAvatarSelect(avatar.id)}
                >
                  <Box
                    display='flex'
                    flexDirection='column'
                    alignItems='center'
                  >
                    <Avatar
                      seed={avatar.seed}
                      avatarStyle={avatar.style}
                      size={60}
                      options={avatar.options}
                      sx={{ mb: 1 }}
                    />
                    <Typography variant='caption' textAlign='center'>
                      {avatar.name}
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
            Upload your own custom avatar image:
          </Typography>

          <Box
            display='flex'
            flexDirection='column'
            alignItems='center'
            gap={2}
          >
            {uploadPreview ? (
              <Box textAlign='center'>
                <MuiAvatar
                  src={uploadPreview}
                  sx={{ width: 80, height: 80, mb: 2 }}
                />
                <Typography variant='body2' color='text.secondary'>
                  Preview of your uploaded image
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  border: 2,
                  borderColor: 'divider',
                  borderStyle: 'dashed',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  '&:hover': {
                    borderColor: 'primary.main'
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <AddIcon sx={{ fontSize: 32, color: 'text.secondary' }} />
              </Box>
            )}

            {uploadError && (
              <Alert severity='error' sx={{ width: '100%' }}>
                {uploadError}
              </Alert>
            )}

            <Button
              variant='outlined'
              startIcon={<UploadIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <CircularProgress size={20} /> : 'Choose Image'}
            </Button>

            <Typography
              variant='caption'
              color='text.secondary'
              textAlign='center'
            >
              Supported formats: JPG, PNG, GIF (max 5MB). Images will be
              automatically resized to 200px for optimal avatar display.
            </Typography>

            <input
              ref={fileInputRef}
              type='file'
              accept='image/*'
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            Customize your own avatar with different styles and options:
          </Typography>

          <Box display='flex' gap={3} sx={{ minHeight: 400 }}>
            {/* Preview - Sticky and centered */}
            <Box
              display='flex'
              flexDirection='column'
              alignItems='center'
              sx={{
                minWidth: 120,
                position: 'sticky',
                top: 20,
                height: 'fit-content',
                alignSelf: 'flex-start'
              }}
            >
              <Avatar
                seed={customSeed}
                avatarStyle={getPreviewStyle()}
                size={80}
                options={getPreviewOptions()}
                sx={{ mb: 2 }}
              />
              <Typography
                variant='caption'
                textAlign='center'
                color='text.secondary'
              >
                Preview
              </Typography>
              {hoverStyle && hoverStyle !== customStyle && (
                <Typography
                  variant='caption'
                  textAlign='center'
                  color='primary'
                  sx={{ mt: 1 }}
                >
                  Hovering:{' '}
                  {AVATAR_STYLES.find(s => s.value === hoverStyle)?.label}
                </Typography>
              )}
            </Box>

            {/* Customization Controls */}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ mb: 3 }}>
                <Typography variant='h6' gutterBottom>
                  Avatar Style & Base
                </Typography>
                <Box
                  display='grid'
                  gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
                  gap={2}
                >
                  {/* Avatar Style with Hover Preview */}
                  <Box
                    sx={{
                      gridColumn: {
                        xs: '1 / -1',
                        md: customStyle === 'lorelei' ? '1 / -1' : 'auto'
                      }
                    }}
                  >
                    <FormControl fullWidth size='small'>
                      <InputLabel>Avatar Style</InputLabel>
                      <Select
                        value={customStyle}
                        label='Avatar Style'
                        onChange={e =>
                          handleCustomStyleChange(e.target.value as AvatarStyle)
                        }
                      >
                        {AVATAR_STYLES.map(style => (
                          <MenuItem
                            key={style.value}
                            value={style.value}
                            onMouseEnter={() =>
                              setHoverStyle(style.value as AvatarStyle)
                            }
                            onMouseLeave={() => setHoverStyle(null)}
                          >
                            <Box display='flex' alignItems='center' gap={2}>
                              <Avatar
                                seed={customSeed}
                                avatarStyle={style.value as AvatarStyle}
                                size={24}
                                options={(() => {
                                  // Get appropriate options for each style
                                  const styleOptions: Record<string, any> = {}
                                  switch (style.value) {
                                    case 'avataaars':
                                      styleOptions.backgroundColor = ['b6e3f4']
                                      styleOptions.mouth = ['smile']
                                      styleOptions.eyes = ['happy']
                                      styleOptions.top = ['longButNotTooLong']
                                      styleOptions.hairColor = ['a55728']
                                      break
                                    case 'personas':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'bottts':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      styleOptions.top = ['antenna']
                                      styleOptions.faceColor = ['ffdbac']
                                      break
                                    case 'micah':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'lorelei':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      styleOptions.head = ['variant01']
                                      styleOptions.hair = ['variant48']
                                      styleOptions.hairColor = ['a55728']
                                      break
                                    case 'thumbs':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'identicon':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'initials':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'miniavs':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    case 'shapes':
                                      styleOptions.backgroundColor = ['ffdfbf']
                                      break
                                    default:
                                      styleOptions.backgroundColor = ['ffdfbf']
                                  }
                                  return styleOptions
                                })()}
                              />
                              <Box>
                                <Typography variant='body2'>
                                  {style.label}
                                </Typography>
                                <Typography
                                  variant='caption'
                                  color='text.secondary'
                                >
                                  {style.description}
                                </Typography>
                              </Box>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>

                  {/* Seed or Lorelei Faces */}
                  {customStyle === 'lorelei' ? (
                    <Box sx={{ gridColumn: '1 / -1' }}>
                      <Typography variant='subtitle2' gutterBottom>
                        Choose a Face
                      </Typography>
                      <Box
                        display='grid'
                        gridTemplateColumns={{
                          xs: 'repeat(2, 1fr)',
                          sm: 'repeat(3, 1fr)',
                          md: 'repeat(4, 1fr)'
                        }}
                        gap={1}
                      >
                        {LORELEI_FACES.map(face => (
                          <Paper
                            key={face.id}
                            elevation={selectedLoreleiFace === face.id ? 4 : 1}
                            sx={{
                              p: 1,
                              cursor: 'pointer',
                              border: selectedLoreleiFace === face.id ? 2 : 1,
                              borderColor:
                                selectedLoreleiFace === face.id
                                  ? 'primary.main'
                                  : 'divider',
                              '&:hover': {
                                elevation: 2,
                                borderColor: 'primary.main'
                              }
                            }}
                            onClick={() => handleLoreleiFaceSelect(face.id)}
                          >
                            <Box
                              display='flex'
                              flexDirection='column'
                              alignItems='center'
                            >
                              <Avatar
                                seed='lorelei-face'
                                avatarStyle='lorelei'
                                size={40}
                                options={face.options}
                                sx={{ mb: 1 }}
                              />
                              <Typography variant='caption' textAlign='center'>
                                {face.name}
                              </Typography>
                            </Box>
                          </Paper>
                        ))}
                      </Box>
                    </Box>
                  ) : (
                    <FormControl fullWidth size='small'>
                      <InputLabel>Seed</InputLabel>
                      <Select
                        value={customSeed}
                        label='Seed'
                        onChange={e => {
                          // CRITICAL FIX: Mark as custom avatar when user changes seed
                          console.log(
                            'AvatarSelector: Seed change - marking as custom:',
                            e.target.value
                          )
                          setSelectedAvatar(null)
                          setCustomSeed(e.target.value)
                        }}
                      >
                        <MenuItem value='custom-avatar'>Custom Avatar</MenuItem>
                        <MenuItem value='music-lover'>Music Lover</MenuItem>
                        <MenuItem value='guitar-player'>Guitar Player</MenuItem>
                        <MenuItem value='rock-star'>Rock Star</MenuItem>
                        <MenuItem value='jazz-musician'>Jazz Musician</MenuItem>
                        <MenuItem value='classical-artist'>
                          Classical Artist
                        </MenuItem>
                      </Select>
                    </FormControl>
                  )}
                </Box>
              </Box>

              {/* Dynamic options based on style */}
              {Object.keys(getAvailableOptions(customStyle)).length > 0 && (
                <Box>
                  <Typography variant='h6' gutterBottom>
                    Customization Options
                  </Typography>
                  <Box
                    display='grid'
                    gridTemplateColumns={{
                      xs: '1fr',
                      sm: '1fr 1fr',
                      md: '1fr 1fr 1fr'
                    }}
                    gap={2}
                  >
                    {Object.entries(getAvailableOptions(customStyle)).map(
                      ([option, choices]) => (
                        <FormControl key={option} fullWidth size='small'>
                          <InputLabel>
                            {option
                              .replace(/([A-Z])/g, ' $1')
                              .replace(/^./, str => str.toUpperCase())}
                          </InputLabel>
                          <Select
                            value={customOptions[option]?.[0] || ''}
                            label={option
                              .replace(/([A-Z])/g, ' $1')
                              .replace(/^./, str => str.toUpperCase())}
                            onChange={e =>
                              handleCustomOptionChange(option, e.target.value)
                            }
                          >
                            {(
                              choices as Array<{
                                value: string
                                label: string
                              }>
                            ).map(choice => (
                              <MenuItem key={choice.value} value={choice.value}>
                                {renderDropdownItem(option, choice)}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )
                    )}
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </TabPanel>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleConfirm}
          variant='contained'
          disabled={!selectedAvatar && !uploadedFile && tabValue !== 2}
        >
          Confirm Selection
        </Button>
      </DialogActions>
    </Dialog>
  )
}
