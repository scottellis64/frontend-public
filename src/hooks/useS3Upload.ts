import { useState, useCallback } from 'react'
import { API } from 'aws-amplify'
import { UploadResponse, UploadHookState } from 'types'

export interface UseS3UploadReturn extends UploadHookState {
  upload: (file: File, resourceId?: number) => Promise<UploadResponse>
}

export const useS3Upload = (): UseS3UploadReturn => {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  const upload = useCallback(
    async (file: File, resourceId?: number): Promise<UploadResponse> => {
      setUploading(true)
      setError(null)
      setProgress(0)

      try {
        // Step 1: Get presigned upload URL from backend
        const uploadUrlResponse = await API.post(
          'fretstop',
          '/api/resources/upload-url',
          {
            body: {
              fileName: file.name,
              contentType: file.type,
              resourceId
            }
          }
        )

        const { uploadUrl, s3Key } = uploadUrlResponse

        // Step 2: Upload file directly to S3
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type
          }
        })

        if (!uploadResponse.ok) {
          throw new Error(`S3 upload failed: ${uploadResponse.statusText}`)
        }

        setProgress(100)

        // Step 3: Generate presigned URL for reading the file
        const readUrlResponse = await API.get(
          'fretstop',
          '/api/resources/download-url',
          {
            queryStringParameters: {
              s3Key
            }
          }
        )

        return {
          s3Key,
          url: readUrlResponse.url
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Upload failed'
        setError(errorMessage)
        throw new Error(errorMessage)
      } finally {
        setUploading(false)
      }
    },
    []
  )

  return {
    upload,
    uploading,
    loading: uploading, // Map uploading to loading for consistency with BaseApiHookState
    error,
    progress
  }
}
