import {
  MusicNote as FretboardIcon,
  VideoLibrary as VideoIcon,
  Audiotrack as AudioIcon,
  Description as TabIcon,
  Lyrics as LyricsIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Link as LinkIcon,
  Piano as ChordChartIcon,
  Tab as TablatureIcon
} from '@mui/icons-material'

export const CONTENT_TYPE_LABELS = {
  chord_chart: 'Chord Chart',
  fretboard: 'Fretboard',
  video: 'Video',
  audio: 'Audio',
  tab: 'Tab',
  tablature: 'Tablature',
  lyrics: 'Lyrics',
  image: 'Image',
  pdf: 'PDF',
  link: 'External Link'
} as const

export const CONTENT_TYPE_ICONS = {
  chord_chart: ChordChartIcon,
  fretboard: FretboardIcon,
  video: VideoIcon,
  audio: AudioIcon,
  tab: TabIcon,
  tablature: TablatureIcon,
  lyrics: LyricsIcon,
  image: ImageIcon,
  pdf: PdfIcon,
  link: LinkIcon
} as const
