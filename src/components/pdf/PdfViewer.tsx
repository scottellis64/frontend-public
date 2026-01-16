import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Paper,
  Chip,
  Button
} from '@mui/material'
import {
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  NavigateBefore as PrevIcon,
  NavigateNext as NextIcon,
  Fullscreen as FullscreenIcon,
  FitScreen as FitToWidthIcon
} from '@mui/icons-material'

// Set up PDF.js worker to use local worker file
const setupPdfWorker = () => {
  try {
    // Use local worker file served from public directory
    const localWorkerSrc = '/workers/pdf.worker.min.js'
    pdfjs.GlobalWorkerOptions.workerSrc = localWorkerSrc

    console.log('PDF.js version:', pdfjs.version)
    console.log('PDF worker URL (local):', localWorkerSrc)
  } catch (error) {
    console.warn(
      'Failed to set up local PDF worker, using CDN fallback:',
      error
    )

    // Fallback to CDN if local worker fails
    const fallbackWorkerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
    pdfjs.GlobalWorkerOptions.workerSrc = fallbackWorkerSrc

    console.log('PDF worker URL (fallback):', fallbackWorkerSrc)
  }
}

// Initialize worker
setupPdfWorker()

export interface PdfViewerProps {
  url: string
  initialPage?: number
  height?: number
  width?: string
  className?: string
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  url,
  initialPage = 1,
  height = 400,
  width = '100%',
  className
}) => {
  const [numPages, setNumPages] = useState<number | null>(null)
  const [pageNumber, setPageNumber] = useState<number>(initialPage)
  const [scale, setScale] = useState<number>(1.0)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState<number>(0)
  const [fitToWidth, setFitToWidth] = useState<boolean>(true)
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const [pageWidth, setPageWidth] = useState<number>(0)

  const contentRef = useRef<HTMLDivElement>(null)

  // Measure container width
  const measureContainerWidth = useCallback(() => {
    if (contentRef.current) {
      const width = contentRef.current.clientWidth - 16 // Account for padding
      setContainerWidth(width)
      console.log('Container width measured:', width)
    }
  }, [])

  // Set up ResizeObserver to track container size changes
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      measureContainerWidth()
    })

    if (contentRef.current) {
      resizeObserver.observe(contentRef.current)
      measureContainerWidth() // Initial measurement
    }

    return () => {
      resizeObserver.disconnect()
    }
  }, [measureContainerWidth])

  // Calculate and apply fit-to-width scale
  const applyFitToWidth = useCallback(() => {
    if (containerWidth > 0 && pageWidth > 0) {
      const calculatedScale = containerWidth / pageWidth
      console.log(
        `Applying fit-to-width: container=${containerWidth}, page=${pageWidth}, scale=${calculatedScale}`
      )
      setScale(calculatedScale)
    }
  }, [containerWidth, pageWidth])

  // Apply fit-to-width when container or page dimensions change
  useEffect(() => {
    if (fitToWidth) {
      applyFitToWidth()
    }
  }, [fitToWidth, applyFitToWidth])

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages)
      setLoading(false)
      setError(null)
      console.log('PDF loaded successfully with', numPages, 'pages')
    },
    []
  )

  const onPageLoadSuccess = useCallback((page: any) => {
    const { width } = page.getViewport({ scale: 1 })
    setPageWidth(width)
    console.log('Page width measured:', width)
  }, [])

  const onDocumentLoadError = useCallback(
    (error: Error) => {
      console.error('PDF load error:', error)
      console.error('PDF URL:', url)
      console.error('PDF worker URL:', pdfjs.GlobalWorkerOptions.workerSrc)

      // Check if this is a worker-related error
      if (
        error.message.includes('worker') ||
        error.message.includes('Worker')
      ) {
        setError(
          'PDF worker failed to load. Please check your internet connection or try refreshing the page.'
        )
      } else if (error.message.includes('fetch')) {
        setError(
          'Failed to fetch PDF document. Please check the URL or try again later.'
        )
      } else {
        setError(`Failed to load PDF: ${error.message}`)
      }
      setLoading(false)
    },
    [url]
  )

  const onPageLoadError = useCallback((error: Error) => {
    console.error('PDF page load error:', error)
    setError('Failed to load PDF page')
  }, [])

  const goToPrevPage = useCallback(() => {
    setPageNumber(prev => Math.max(1, prev - 1))
    // Page dimensions might change, so clear current page width
    setPageWidth(0)
  }, [])

  const goToNextPage = useCallback(() => {
    setPageNumber(prev => Math.min(numPages || 1, prev + 1))
    // Page dimensions might change, so clear current page width
    setPageWidth(0)
  }, [numPages])

  const zoomIn = useCallback(() => {
    setFitToWidth(false) // Disable fit-to-width when manually zooming
    setScale(prev => Math.min(3.0, prev + 0.2))
  }, [])

  const zoomOut = useCallback(() => {
    setFitToWidth(false) // Disable fit-to-width when manually zooming
    setScale(prev => Math.max(0.1, prev - 0.2)) // Lower minimum zoom to 0.1
  }, [])

  const toggleFitToWidth = useCallback(() => {
    const newFitToWidth = !fitToWidth
    setFitToWidth(newFitToWidth)

    if (newFitToWidth) {
      // Apply fit-to-width immediately when enabled
      applyFitToWidth()
    }
  }, [fitToWidth, applyFitToWidth])

  const handleFullscreen = useCallback(() => {
    // Simple fullscreen implementation - could be enhanced with a modal
    window.open(url, '_blank')
  }, [url])

  const handleRetry = useCallback(() => {
    console.log('Retrying PDF load, attempt:', retryCount + 1)

    // On retry, try CDN fallbacks with correct .mjs extension
    if (retryCount === 0) {
      const fallbackWorkerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
      pdfjs.GlobalWorkerOptions.workerSrc = fallbackWorkerSrc
      console.log('Switching to unpkg CDN worker URL:', fallbackWorkerSrc)
    } else if (retryCount === 1) {
      const jsDelivrWorkerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`
      pdfjs.GlobalWorkerOptions.workerSrc = jsDelivrWorkerSrc
      console.log('Switching to jsdelivr CDN worker URL:', jsDelivrWorkerSrc)
    }

    setRetryCount(prev => prev + 1)
    setError(null)
    setLoading(true)
  }, [retryCount])

  if (error) {
    return (
      <Paper
        sx={{
          p: 2,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Alert
          severity='error'
          sx={{ width: '100%' }}
          action={
            retryCount < 3 && (
              <Button
                color='inherit'
                size='small'
                onClick={handleRetry}
                disabled={loading}
                variant='outlined'
              >
                {loading ? 'Retrying...' : 'Retry'}
              </Button>
            )
          }
        >
          <Box>
            <Typography variant='body2' sx={{ mb: 1 }}>
              {error}
            </Typography>
            {retryCount > 0 && (
              <Typography variant='caption' color='text.secondary'>
                Retry attempt: {retryCount}/3
              </Typography>
            )}
          </Box>
        </Alert>
      </Paper>
    )
  }

  return (
    <Box
      className={className}
      sx={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        overflow: 'hidden'
      }}
    >
      {/* PDF Controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          flexShrink: 0
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title='Previous page'>
            <span>
              <IconButton
                size='small'
                onClick={goToPrevPage}
                disabled={pageNumber <= 1}
              >
                <PrevIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Chip
            label={`${pageNumber} / ${numPages || '?'}`}
            size='small'
            variant='outlined'
          />

          <Tooltip title='Next page'>
            <span>
              <IconButton
                size='small'
                onClick={goToNextPage}
                disabled={pageNumber >= (numPages || 1)}
              >
                <NextIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title='Fit to width'>
            <span>
              <IconButton
                size='small'
                onClick={toggleFitToWidth}
                color={fitToWidth ? 'primary' : 'default'}
                sx={{
                  bgcolor: fitToWidth ? 'primary.main' : 'transparent',
                  color: fitToWidth ? 'primary.contrastText' : 'inherit',
                  '&:hover': {
                    bgcolor: fitToWidth ? 'primary.dark' : 'action.hover'
                  }
                }}
              >
                <FitToWidthIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title='Zoom out'>
            <span>
              <IconButton
                size='small'
                onClick={zoomOut}
                disabled={scale <= 0.1}
              >
                <ZoomOutIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Chip
            label={`${Math.round(scale * 100)}%`}
            size='small'
            variant='outlined'
          />

          <Tooltip title='Zoom in'>
            <span>
              <IconButton size='small' onClick={zoomIn} disabled={scale >= 3.0}>
                <ZoomInIcon />
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title='Open in new window'>
            <IconButton size='small' onClick={handleFullscreen}>
              <FullscreenIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* PDF Content */}
      <Box
        ref={contentRef}
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          overflow: 'auto',
          bgcolor: 'grey.100',
          p: 1,
          minHeight: 0 // Ensure flex child respects container bounds
        }}
      >
        {loading && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2
            }}
          >
            <CircularProgress />
            <Typography variant='body2' color='text.secondary'>
              Loading PDF...
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: '100%',
            maxHeight: '100%',
            overflow: 'visible' // Allow PDF to show but parent will handle scrolling
          }}
        >
          <Document
            key={`pdf-${retryCount}`} // Force re-mount on retry
            file={url}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={null} // Use our custom loading indicator
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              onLoadSuccess={onPageLoadSuccess}
              onLoadError={onPageLoadError}
              renderTextLayer={false} // Disable text layer for better performance
              renderAnnotationLayer={false} // Disable annotation layer for better performance
            />
          </Document>
        </Box>
      </Box>
    </Box>
  )
}
