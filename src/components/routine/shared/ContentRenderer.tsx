import React, { useCallback } from 'react'
import { Box, Chip, IconButton } from '@mui/material'
import { Cancel as CancelIcon } from '@mui/icons-material'
import { Fretboard, PdfViewer } from 'components'
import { VideoPlayer } from '../../video/video_player/VideoPlayer'
import { WidgetWrapper } from './WidgetWrapper'
import { WidgetProvider, useWidgetContext } from './WidgetContext'
import { CONTENT_TYPE_LABELS } from './constants'
import { WidgetContextType } from './WidgetContext'
import {
  ResourceManifest,
  VideoConfig,
  ResourceTypeName
} from '@fretstop/types'

export interface ContentRendererProps {
  content: any
  isEditing?: boolean
  onRemoveContent?: (contentId: string) => void
  onConfigureWidget?: (contentId: string) => void
  onWidgetInfo?: (contentId: string) => void
  fretboardIdPrefix?: string
  layoutType?: 'tab' | 'stack' | 'minimal'
}

const ContentRendererInner: React.FC<Omit<ContentRendererProps, 'layoutType'>> =
  React.memo(
    ({
      content,
      isEditing = false,
      onRemoveContent,
      onConfigureWidget,
      onWidgetInfo,
      fretboardIdPrefix = 'routine-fretboard-'
    }) => {
      const { layout } = useWidgetContext() as unknown as WidgetContextType
      const contentType = content.config?.config?.type

      // Memoize callback functions to prevent unnecessary re-renders
      const handleConfigure = useCallback(() => {
        onConfigureWidget?.(content.id)
      }, [onConfigureWidget, content.id])

      const handleInfo = useCallback(() => {
        onWidgetInfo?.(content.id)
      }, [onWidgetInfo, content.id])

      const handleRemove = useCallback(() => {
        onRemoveContent?.(content.id)
      }, [onRemoveContent, content.id])

      // Render Fretboard component if config type is 'fretboard'
      if (contentType === 'fretboard') {
        const fretboardId = `${fretboardIdPrefix}${content.id}`

        return (
          <WidgetWrapper
            key={content.id}
            title={content.title}
            onConfigure={handleConfigure}
            onInfo={handleInfo}
          >
            {isEditing && onRemoveContent && layout === 'stack' && (
              <IconButton
                size='small'
                sx={{ position: 'absolute', top: 8, right: 8 }}
                onClick={handleRemove}
              >
                <CancelIcon fontSize='small' />
              </IconButton>
            )}

            <Fretboard
              id={fretboardId}
              height={200}
              fretWidth={2}
              guitarNutWidth={10}
            />
          </WidgetWrapper>
        )
      }

      // Render PDF component if config type is 'pdf'
      if (contentType === 'pdf') {
        const pdfConfig = content.config?.config || {}
        const pdfUrl = pdfConfig.url

        return (
          <WidgetWrapper
            key={content.id}
            title={content.title}
            onConfigure={handleConfigure}
            onInfo={handleInfo}
          >
            {isEditing && onRemoveContent && layout === 'stack' && (
              <IconButton
                size='small'
                sx={{ position: 'absolute', top: 8, right: 8 }}
                onClick={handleRemove}
              >
                <CancelIcon fontSize='small' />
              </IconButton>
            )}

            {pdfUrl ? (
              <PdfViewer
                url={pdfUrl}
                initialPage={pdfConfig.page || 1}
                height={layout === 'tab' ? 500 : 400}
                width='100%'
              />
            ) : (
              <Chip
                label='PDF not configured'
                color='warning'
                size='small'
                sx={{ mt: 1 }}
              />
            )}
          </WidgetWrapper>
        )
      }

      // Render Video component if config type is 'video'
      if (contentType === 'video') {
        const videoConfig = content.config?.config || {}

        // Create a video resource object that VideoPlayer expects
        const videoResource: ResourceManifest<VideoConfig> = {
          id: parseInt(content.id),
          parentId: null,
          name: content.title || 'Video',
          description: content.description || '',
          resourceType: ResourceTypeName.VIDEO,
          config: {
            id: content.id,
            type: ResourceTypeName.VIDEO,
            sourceUrl: videoConfig.url,
            s3Key: videoConfig.video_s3_key,
            videoUrl: videoConfig.url,
            thumbnailUrl: videoConfig.thumbnail_url,
            thumbnailS3Key: videoConfig.thumbnail_s3_key
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }

        return (
          <WidgetWrapper
            key={content.id}
            title={content.title}
            onConfigure={handleConfigure}
            onInfo={handleInfo}
          >
            {isEditing && onRemoveContent && layout === 'stack' && (
              <IconButton
                size='small'
                sx={{ position: 'absolute', top: 8, right: 8 }}
                onClick={handleRemove}
              >
                <CancelIcon fontSize='small' />
              </IconButton>
            )}

            {videoConfig.video_s3_key || videoConfig.url ? (
              <Box
                sx={{
                  width: '100%',
                  maxWidth: '100%',
                  // For tab layout (routine overview), set a reasonable max height
                  maxHeight: layout === 'tab' ? '300px' : '400px',
                  // For stack layout, allow more height
                  minHeight: layout === 'stack' ? '300px' : 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'visible',
                  borderRadius: '8px'
                }}
              >
                <VideoPlayer
                  videoId={content.id}
                  videoResource={videoResource}
                  size={layout === 'tab' ? 'small' : 'responsive'}
                />
              </Box>
            ) : (
              <Chip
                label='Video not configured'
                color='warning'
                size='small'
                sx={{ mt: 1 }}
              />
            )}
          </WidgetWrapper>
        )
      }

      // Default rendering for other content types
      return (
        <WidgetWrapper
          key={content.id}
          title={content.title}
          onConfigure={handleConfigure}
          onInfo={handleInfo}
        >
          {isEditing && onRemoveContent && layout === 'stack' && (
            <IconButton
              size='small'
              sx={{ position: 'absolute', top: 8, right: 8 }}
              onClick={handleRemove}
            >
              <CancelIcon fontSize='small' />
            </IconButton>
          )}

          {contentType && (
            <Chip
              label={
                CONTENT_TYPE_LABELS[
                  contentType as keyof typeof CONTENT_TYPE_LABELS
                ] || contentType
              }
              size='small'
              sx={{ mt: 1 }}
            />
          )}
        </WidgetWrapper>
      )
    }
  )

// Main ContentRenderer component that provides the widget context
export const ContentRenderer: React.FC<ContentRendererProps> = React.memo(
  ({
    content,
    isEditing = false,
    onRemoveContent,
    onConfigureWidget,
    onWidgetInfo,
    fretboardIdPrefix = 'routine-fretboard-',
    layoutType = 'stack'
  }) => {
    return (
      <WidgetProvider
        layoutType={layoutType}
        isEditing={isEditing}
        onConfigure={onConfigureWidget}
        onInfo={onWidgetInfo}
        onRemove={onRemoveContent}
      >
        <ContentRendererInner
          content={content}
          isEditing={isEditing}
          onRemoveContent={onRemoveContent}
          onConfigureWidget={onConfigureWidget}
          onWidgetInfo={onWidgetInfo}
          fretboardIdPrefix={fretboardIdPrefix}
        />
      </WidgetProvider>
    )
  }
)

ContentRendererInner.displayName = 'ContentRendererInner'
ContentRenderer.displayName = 'ContentRenderer'
