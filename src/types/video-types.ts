// todo: remove these types and use the DB types instead
import {
  ResourceManifest,
  TagStatsManifest,
  VideoConfig
} from '@fretstop/types'

export interface DownloadJob {
  jobId: string
  title?: string
  videoUrl: string
  submitTime: string
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
  errorMessage?: string
}

export interface VideoState {
  videos: ResourceManifest<VideoConfig>[]
  tagStats: TagStatsManifest[]
  downloadJobs: DownloadJob[]
  loading: boolean
  tagsLoading: boolean
  error: string | null
  initialized: boolean
  tagStatsInitialized: boolean
}
