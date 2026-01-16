/**
 * Common types used across multiple hooks to avoid duplication
 */

import { DefaultMeetingSession } from 'amazon-chime-sdk-js'

// ============================================================================
// API Hook Return Types - Common pattern across all API hooks
// ============================================================================

export interface BaseApiHookState {
  loading: boolean
  error: string | null
}

export interface ApiHookReturn<T> extends BaseApiHookState {
  data: T
  clearError: () => void
}

// ============================================================================
// Meeting/Chime Session Types
// ============================================================================

/**
 * Unified meeting session state that combines ChimeSessionState and MeetingSession
 * This replaces both ChimeSessionState from useChimeSession and MeetingSession from useMeetings
 */
export interface MeetingSessionState {
  meetingSession: DefaultMeetingSession | null
  isConnected: boolean
  isAudioMuted: boolean
  isVideoMuted: boolean
  isScreenSharing: boolean
  remoteVideoTiles: Map<number, any>
}

// ============================================================================
// WebSocket Types
// ============================================================================

export interface WebSocketMessage {
  type: string
  job?: any
  videoResource?: any
}

export interface UseWebSocketOptions {
  onJobUpdate?: (job: any, videoResource?: any) => void
  onJobFailed?: (job: any) => void
  onError?: (error: Event) => void
  onConnect?: () => void
  onDisconnect?: () => void
}

// ============================================================================
// Upload Types
// ============================================================================

export interface UploadResponse {
  s3Key: string
  url?: string
}

export interface UploadHookState extends BaseApiHookState {
  uploading: boolean
  progress: number
}

// ============================================================================
// Content Type Mapping
// ============================================================================

/**
 * Maps content types to resource type names for consistent type resolution
 */
export const CONTENT_TYPE_TO_RESOURCE_TYPE: Record<string, string> = {
  fretboard: 'widget',
  tablature: 'widget',
  pdf: 'widget',
  link: 'widget',
  audio: 'audio',
  video: 'video'
}

// ============================================================================
// CRUD Operation Types
// ============================================================================

export interface CrudHookReturn<T, CreateT, UpdateT, DeleteT>
  extends BaseApiHookState {
  items: T[]
  create: (item: CreateT) => Promise<T>
  update: (item: UpdateT) => Promise<T>
  delete: (request: DeleteT) => Promise<void>
  refresh: () => Promise<T[]>
  setLoading: (loading: boolean) => void
}
