import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ConsoleLogger,
  DefaultDeviceController,
  DefaultMeetingSession,
  LogLevel,
  MeetingSessionConfiguration
} from 'amazon-chime-sdk-js'
import { MeetingInfo, MeetingSessionState } from 'types'

export interface UseChimeSessionReturn {
  chimeSession: MeetingSessionState
  startMeeting: () => Promise<void>
  leaveMeeting: () => Promise<void>
  toggleAudio: () => Promise<void>
  toggleVideo: () => Promise<void>
  toggleScreenShare: () => Promise<void>
  bindRemoteVideo: (tileId: number, videoElement: HTMLVideoElement) => void
}

export function useChimeSession(
  meetingInfo: MeetingInfo | null,
  videoElementRef: React.RefObject<HTMLVideoElement>,
  audioElementRef: React.RefObject<HTMLAudioElement>,
  onError?: (err: string) => void
): UseChimeSessionReturn {
  const [chimeSession, setChimeSession] = useState<MeetingSessionState>({
    meetingSession: null,
    isConnected: false,
    isAudioMuted: false,
    isVideoMuted: false,
    isScreenSharing: false,
    remoteVideoTiles: new Map()
  })

  const logger = useMemo(
    () => new ConsoleLogger('useChimeSession', LogLevel.INFO),
    []
  )
  const deviceController = useMemo(
    () => new DefaultDeviceController(logger),
    [logger]
  )

  // Start Meeting
  const startMeeting = useCallback(async (): Promise<void> => {
    if (!meetingInfo) throw new Error('No meeting information available')
    let meetingSessionInstance: DefaultMeetingSession | null = null
    try {
      const configuration = new MeetingSessionConfiguration(
        meetingInfo.meeting,
        meetingInfo.attendees[0]
      )
      meetingSessionInstance = new DefaultMeetingSession(
        configuration,
        logger,
        deviceController
      )
      setChimeSession(prev => ({
        ...prev,
        meetingSession: meetingSessionInstance
      }))
      const audioVideo = meetingSessionInstance.audioVideo
      if (audioElementRef.current) {
        audioVideo.bindAudioElement(audioElementRef.current)
      }
      audioVideo.addDeviceChangeObserver({
        audioInputsChanged: () => {},
        audioOutputsChanged: () => {},
        videoInputsChanged: () => {}
      })
      audioVideo.addObserver({
        videoTileDidUpdate: (tileState: any) => {
          logger.info(
            `videoTileDidUpdate: tileId=${tileState.tileId}, localTile=${tileState.localTile}`
          )
          if (!tileState.tileId) {
            return
          }

          if (tileState.localTile) {
            // It's our own video. Bind it to the video element.
            if (videoElementRef.current) {
              logger.info(
                `Binding local video tile ${tileState.tileId} to video element.`
              )
              audioVideo.bindVideoElement(
                tileState.tileId,
                videoElementRef.current
              )
            }
          } else {
            // It's a remote participant's video. Add it to the state to be rendered.
            logger.info(
              `Adding remote video tile ${tileState.tileId} to state.`
            )
            setChimeSession(prev => {
              const newTiles = new Map(prev.remoteVideoTiles)
              newTiles.set(tileState.tileId, tileState)
              return { ...prev, remoteVideoTiles: newTiles }
            })
          }
        },
        audioVideoDidStart: () => {
          logger.info('Audio-video started.')
        },
        audioVideoDidStop: sessionStatus => {
          logger.warn(
            `Audio-video stopped. Status: ${sessionStatus.statusCode()}`
          )
        },
        videoTileWasRemoved: (tileId: number) => {
          logger.info(`videoTileWasRemoved: tileId=${tileId}`)
          setChimeSession(prev => {
            const newTiles = new Map(prev.remoteVideoTiles)
            newTiles.delete(tileId)
            return { ...prev, remoteVideoTiles: newTiles }
          })
        }
      })

      const audioInputDevices = await audioVideo.listAudioInputDevices()
      const videoInputDevices = await audioVideo.listVideoInputDevices()

      if (audioInputDevices.length === 0 || videoInputDevices.length === 0) {
        throw new Error(
          'No media devices found. Please check camera/microphone permissions.'
        )
      }

      await audioVideo.startAudioInput(audioInputDevices[0].deviceId)
      await audioVideo.startVideoInput(videoInputDevices[0].deviceId)

      await audioVideo.start()
      setChimeSession(prev => ({ ...prev, isConnected: true }))
      await audioVideo.startLocalVideoTile()
    } catch (err) {
      if (onError) {
        onError(err instanceof Error ? err.message : String(err))
      }
      // Ensure cleanup on failure
      if (meetingSessionInstance) {
        await meetingSessionInstance.audioVideo.stop()
      }
      throw err
    }
  }, [
    meetingInfo,
    logger,
    deviceController,
    videoElementRef,
    audioElementRef,
    onError
  ])

  // Leave Meeting
  const leaveMeeting = useCallback(async (): Promise<void> => {
    if (chimeSession.meetingSession) {
      const session = chimeSession.meetingSession
      try {
        // Stop the Chime session
        await session.audioVideo.stop()

        // Stop and release camera/microphone streams
        const audioVideo = session.audioVideo
        await audioVideo.stopAudioInput()
        await audioVideo.stopVideoInput()

        // Clear video element
        if (videoElementRef.current) {
          videoElementRef.current.srcObject = null
        }
      } catch (err) {
        logger.error(`Error leaving meeting: ${err}`)
      } finally {
        setChimeSession({
          meetingSession: null,
          isConnected: false,
          isAudioMuted: false,
          isVideoMuted: false,
          isScreenSharing: false,
          remoteVideoTiles: new Map()
        })
      }
    }
  }, [chimeSession.meetingSession, logger, videoElementRef])

  // Toggle Audio
  const toggleAudio = useCallback(async (): Promise<void> => {
    if (!chimeSession.meetingSession) return
    const audioVideo = chimeSession.meetingSession.audioVideo
    if (chimeSession.isAudioMuted) {
      await audioVideo.realtimeUnmuteLocalAudio()
    } else {
      await audioVideo.realtimeMuteLocalAudio()
    }
    setChimeSession(prev => ({ ...prev, isAudioMuted: !prev.isAudioMuted }))
  }, [chimeSession.meetingSession, chimeSession.isAudioMuted])

  // Toggle Video
  const toggleVideo = useCallback(async (): Promise<void> => {
    if (!chimeSession.meetingSession) return
    const audioVideo = chimeSession.meetingSession.audioVideo
    if (chimeSession.isVideoMuted) {
      await audioVideo.startLocalVideoTile()
    } else {
      await audioVideo.stopLocalVideoTile()
    }
    setChimeSession(prev => ({ ...prev, isVideoMuted: !prev.isVideoMuted }))
  }, [chimeSession.meetingSession, chimeSession.isVideoMuted])

  // Toggle Screen Share
  const toggleScreenShare = useCallback(async (): Promise<void> => {
    if (!chimeSession.meetingSession) return
    const audioVideo = chimeSession.meetingSession.audioVideo
    if (chimeSession.isScreenSharing) {
      await audioVideo.stopContentShare()
    } else {
      await audioVideo.startContentShareFromScreenCapture()
    }
    setChimeSession(prev => ({
      ...prev,
      isScreenSharing: !prev.isScreenSharing
    }))
  }, [chimeSession.meetingSession, chimeSession.isScreenSharing])

  // Bind Remote Video
  const bindRemoteVideo = useCallback(
    (tileId: number, videoElement: HTMLVideoElement) => {
      if (chimeSession.meetingSession) {
        chimeSession.meetingSession.audioVideo.bindVideoElement(
          tileId,
          videoElement
        )
      }
    },
    [chimeSession.meetingSession]
  )

  // Reset state if meetingInfo changes
  useEffect(() => {
    setChimeSession({
      meetingSession: null,
      isConnected: false,
      isAudioMuted: false,
      isVideoMuted: false,
      isScreenSharing: false,
      remoteVideoTiles: new Map()
    })
  }, [meetingInfo])

  return {
    chimeSession,
    startMeeting,
    leaveMeeting,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    bindRemoteVideo
  }
}
