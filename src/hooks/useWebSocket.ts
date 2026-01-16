import { useEffect, useRef, useCallback, useMemo } from 'react'
import { useDispatch } from 'react-redux'
import { Auth } from 'aws-amplify'
import config from '../config'
import {
  addVideo,
  removeDownloadJob,
  updateDownloadJob,
  AppDispatch
} from 'store'
import { WebSocketMessage, UseWebSocketOptions } from 'types'

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const wsRef = useRef<WebSocket | null>(null)
  const dispatch = useDispatch<AppDispatch>()
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 5

  // Memoize options to prevent unnecessary callback recreation
  const memoizedOptions = useMemo(
    () => options,
    [
      options.onConnect,
      options.onDisconnect,
      options.onError,
      options.onJobUpdate,
      options.onJobFailed
    ]
  )

  const connect = useCallback(async () => {
    try {
      // Get the current user's JWT token for authentication
      const session = await Auth.currentSession()
      const token = session.getIdToken().getJwtToken()

      // WebSocket URL with authentication token
      const wsUrl = `${config.websocket.URL}?token=${encodeURIComponent(token)}`

      console.log('Connecting to WebSocket:', wsUrl)

      const ws = new WebSocket(wsUrl)
      wsRef.current = ws

      ws.onopen = () => {
        console.log('WebSocket connected')
        reconnectAttempts.current = 0
        memoizedOptions.onConnect?.()
      }

      ws.onmessage = event => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          console.log('WebSocket message received:', message)

          switch (message.type) {
            case 'jobUpdate':
              // Handle job updates (both successful and failed)
              if (message.job) {
                console.log('Job update received:', message.job)

                // Update job status in Redux store (only for download-video operations)
                if (message.job.operation === 'download-video') {
                  dispatch(
                    updateDownloadJob({
                      jobId: message.job.jobId,
                      status: message.job.status,
                      errorMessage: message.job.errorMessage
                    })
                  )
                }

                if (message.job.status === 'COMPLETED') {
                  console.log('Job completed:', message.job.operation || 'unknown operation')

                  // Handle video-specific Redux updates
                  if (message.job.operation === 'download-video' && message.videoResource) {
                    console.log(
                      'Video job completed, adding to store:',
                      message.videoResource
                    )

                    // Add the new video to the Redux store
                    dispatch(addVideo(message.videoResource))

                    // Remove the completed download job after a delay
                    setTimeout(() => {
                      dispatch(removeDownloadJob(message.job.jobId))
                    }, 2000)
                  }

                  // Call the success callback for ALL completed jobs
                  memoizedOptions.onJobUpdate?.(
                    message.job,
                    message.videoResource
                  )
                } else if (message.job.status === 'FAILED') {
                  console.log('Job failed:', message.job.errorMessage)

                  // Call the failure callback if provided
                  memoizedOptions.onJobFailed?.(message.job)

                  // Remove the failed download job after a delay (only for video downloads)
                  if (message.job.operation === 'download-video') {
                    setTimeout(() => {
                      dispatch(removeDownloadJob(message.job.jobId))
                    }, 10000) // Keep failed jobs visible for 10 seconds
                  }
                }
              }
              break

            default:
              console.log('Unknown WebSocket message type:', message.type)
          }
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }

      ws.onerror = error => {
        console.error('WebSocket error:', error)
        memoizedOptions.onError?.(error)
      }

      ws.onclose = event => {
        console.log('WebSocket disconnected:', event.code, event.reason)
        wsRef.current = null
        memoizedOptions.onDisconnect?.()

        // Attempt to reconnect unless it was a clean close
        if (
          event.code !== 1000 &&
          reconnectAttempts.current < maxReconnectAttempts
        ) {
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttempts.current),
            30000
          )
          console.log(`Attempting to reconnect in ${delay}ms...`)

          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttempts.current++
            connect()
          }, delay)
        }
      }
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error)
      memoizedOptions.onError?.(error as Event)
    }
  }, [dispatch, memoizedOptions])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User initiated disconnect')
      wsRef.current = null
    }
  }, [])

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected')
    }
  }, [])

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect()

    return () => {
      disconnect()
    }
  }, [connect, disconnect])

  return {
    connect,
    disconnect,
    sendMessage,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN
  }
}
