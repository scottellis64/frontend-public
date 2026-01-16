import React, { useState, useCallback, useRef, useMemo } from 'react'

import { MeetingInfo, MeetingSessionState } from 'types'

import {
  createMeeting as apiCreateMeeting,
  joinMeeting as apiJoinMeeting
} from 'service'

import { useChimeSession } from './useChimeSession'

export interface UseMeetingsReturn {
  meetingId: string
  meetingInfo: MeetingInfo | null
  meetingSession: MeetingSessionState
  loading: boolean
  error: string | null
  createMeeting: () => Promise<void>
  joinMeeting: (meetingIdToJoin: string) => Promise<void>
  startMeeting: () => Promise<void>
  leaveMeeting: () => Promise<void>
  toggleAudio: () => Promise<void>
  toggleVideo: () => Promise<void>
  toggleScreenShare: () => Promise<void>
  setMeetingId: (id: string) => void
  clearError: () => void
  setLoading: (loading: boolean) => void
  videoElementRef: React.RefObject<HTMLVideoElement>
  audioElementRef: React.RefObject<HTMLAudioElement>
  bindRemoteVideo: (tileId: number, videoElement: HTMLVideoElement) => void
}

export const useMeetings = (): UseMeetingsReturn => {
  const [meetingId, setMeetingId] = useState<string>('')
  const [meetingInfo, setMeetingInfo] = useState<MeetingInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const videoElementRef = useRef<HTMLVideoElement>(null)
  const audioElementRef = useRef<HTMLAudioElement>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Chime session hook
  const {
    chimeSession,
    startMeeting,
    leaveMeeting,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    bindRemoteVideo
  } = useChimeSession(
    meetingInfo,
    videoElementRef,
    audioElementRef,
    (err: string) => setError(err)
  )

  // API: Create Meeting
  const createMeeting = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiCreateMeeting()
      setMeetingInfo(data)
      setMeetingId(data.meeting.meetingId)
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to create meeting'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  // API: Join Meeting
  const joinMeeting = useCallback(
    async (meetingIdToJoin: string): Promise<void> => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiJoinMeeting(meetingIdToJoin)
        setMeetingInfo(data)
        setMeetingId(data.meeting.meetingId)
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to join meeting'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // Compose the meetingSession object for compatibility (memoized to prevent re-renders)
  const meetingSession: MeetingSessionState = useMemo(
    () => ({
      meetingSession: chimeSession.meetingSession,
      isConnected: chimeSession.isConnected,
      isAudioMuted: chimeSession.isAudioMuted,
      isVideoMuted: chimeSession.isVideoMuted,
      isScreenSharing: chimeSession.isScreenSharing,
      remoteVideoTiles: chimeSession.remoteVideoTiles
    }),
    [chimeSession]
  )

  return {
    meetingId,
    meetingInfo,
    meetingSession,
    loading,
    error,
    createMeeting,
    joinMeeting,
    startMeeting,
    leaveMeeting,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    setMeetingId,
    clearError,
    setLoading,
    videoElementRef,
    audioElementRef,
    bindRemoteVideo
  }
}
