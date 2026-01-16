import { RefObject, useState, useRef, useLayoutEffect } from 'react'
import { useFretboardDispatch } from 'hooks'

interface UseFretboardResizeProps {
  fretboardId: string
}

interface UseFretboardResizeReturn {
  fretWidths: number[]
  fretboardLength: number
  neckRef: RefObject<HTMLDivElement>
}

export const useFretboardResize = ({
  fretboardId
}: UseFretboardResizeProps): UseFretboardResizeReturn => {
  const [actualLength, setActualLength] = useState<number>(800)
  const [fretWidths, setFretWidths] = useState<number[]>([])
  const { frets, fretWidth } = useFretboardDispatch({ id: fretboardId })

  const neckRef = useRef<HTMLDivElement>(null)
  const resizeObserverRef = useRef<ResizeObserver | null>(null)
  const observedElementRef = useRef<Element | null>(null)

  // Fallback: listen for window resize events
  useLayoutEffect(() => {
    const handleWindowResize = () => {
      if (neckRef.current) {
        const currentWidth = neckRef.current.getBoundingClientRect().width
        if (currentWidth > 0 && currentWidth !== actualLength) {
          setActualLength(currentWidth)
        }
      }
    }

    window.addEventListener('resize', handleWindowResize)
    return () => window.removeEventListener('resize', handleWindowResize)
  }, [fretboardId, actualLength])

  // Use ResizeObserver for immediate, smooth resize updates
  useLayoutEffect(() => {
    if (!neckRef.current) return

    // If we're already observing the same element, don't do anything
    if (observedElementRef.current === neckRef.current) {
      return
    }

    // Disconnect from previous element
    if (resizeObserverRef.current && observedElementRef.current) {
      resizeObserverRef.current.unobserve(observedElementRef.current)
    }

    // Create observer if it doesn't exist
    if (!resizeObserverRef.current) {
      resizeObserverRef.current = new ResizeObserver(entries => {
        for (const entry of entries) {
          const width = entry.contentRect.width
          if (width > 0) {
            setActualLength(width)
          }
        }
      })
    }

    // Observe the new element
    resizeObserverRef.current.observe(neckRef.current)
    observedElementRef.current = neckRef.current

    return () => {
      // Don't disconnect here - keep the observer alive
      // It will be cleaned up when the hook is recreated or component unmounts
    }
  }, [fretboardId, neckRef.current])

  // Force width recalculation when key dependencies change
  useLayoutEffect(() => {
    if (neckRef.current) {
      const currentWidth = neckRef.current.getBoundingClientRect().width
      if (currentWidth > 0 && currentWidth !== actualLength) {
        setActualLength(currentWidth)
      }
    }
  }, [fretboardId, neckRef.current]) // Trigger when element changes

  // Cleanup on unmount
  useLayoutEffect(() => {
    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect()
        resizeObserverRef.current = null
        observedElementRef.current = null
      }
    }
  }, [])

  useLayoutEffect(() => {
    const availableLength = actualLength
    const fretDistances = Array.from(
      { length: frets },
      (_, fretIndex) =>
        availableLength - availableLength / Math.pow(2, (fretIndex + 1) / 12)
    )

    const totalWidth = fretDistances[frets - 1] + fretWidth * (frets - 1)
    const fretWidthPadding = (availableLength - totalWidth) / frets

    const newFretWidths = Array.from({ length: frets }, (_, fretIndex) => {
      const width =
        fretIndex === 0
          ? fretDistances[fretIndex]
          : fretDistances[fretIndex] - fretDistances[fretIndex - 1]
      return width + fretWidthPadding
    })

    setFretWidths(() => newFretWidths)
  }, [frets, fretWidth, actualLength, fretboardId])

  return {
    fretWidths,
    fretboardLength: actualLength,
    neckRef
  }
}
