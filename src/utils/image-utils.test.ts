/**
 * Tests for image utility functions
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { resizeImageForAvatar, formatFileSize } from './image-utils'

// Mock canvas and Image for testing
const mockCanvas = {
  width: 0,
  height: 0,
  getContext: vi.fn(() => ({
    drawImage: vi.fn()
  })),
  toBlob: vi.fn(callback => {
    const mockBlob = new Blob(['mock image data'], { type: 'image/jpeg' })
    callback(mockBlob)
  })
}

const mockImage = {
  width: 0,
  height: 0,
  onload: null as (() => void) | null,
  onerror: null as (() => void) | null,
  src: ''
}

// Mock global objects
// let fileReaderOnLoad: ((e: any) => void) | null = null
// let imageOnLoad: (() => void) | null = null

global.document = {
  createElement: vi.fn((tagName: string) => {
    if (tagName === 'canvas') {
      return mockCanvas
    }
    return {}
  })
} as any

global.Image = vi.fn(() => {
  // When src is set, immediately call onload
  return new Proxy(mockImage, {
    set(target, prop, value) {
      if (prop === 'src') {
        ;(target as any).src = value as string
        if (typeof (target as any).onload === 'function') {
          setTimeout(
            () => (target as any).onload && (target as any).onload(),
            0
          )
        }
        return true
      }
      ;(target as any)[prop] = value
      return true
    }
  })
}) as any

global.FileReader = vi.fn(() => {
  return {
    onload: null,
    onerror: null,
    readAsDataURL: function (this: any) {
      // Simulate async file read
      setTimeout(() => {
        if (typeof this.onload === 'function') {
          this.onload({ target: { result: 'data:image/jpeg;base64,mockdata' } })
        }
      }, 0)
    }
  }
}) as any

describe('imageUtils', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 Bytes')
      expect(formatFileSize(1024)).toBe('1 KB')
      expect(formatFileSize(1024 * 1024)).toBe('1 MB')
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB')
      expect(formatFileSize(1536)).toBe('1.5 KB')
    })
  })

  describe('resizeImageForAvatar', () => {
    it('should resize large images to max size', async () => {
      const mockFile = new File(['mock data'], 'test.jpg', {
        type: 'image/jpeg'
      })

      // Mock a large image (800x600)
      mockImage.width = 800
      mockImage.height = 600

      const result = await resizeImageForAvatar(mockFile, 200, 0.8)

      expect(result).toBeInstanceOf(File)
      expect(result.name).toBe('test.jpg')
      expect(result.type).toBe('image/jpeg')

      // Check that canvas was set to correct dimensions
      expect(mockCanvas.width).toBe(200)
      expect(mockCanvas.height).toBe(150) // 600 * (200/800) = 150
    }, 15000)

    it('should not resize small images', async () => {
      const mockFile = new File(['mock data'], 'test.jpg', {
        type: 'image/jpeg'
      })

      // Mock a small image (100x100)
      mockImage.width = 100
      mockImage.height = 100

      const result = await resizeImageForAvatar(mockFile, 200, 0.8)

      expect(result).toBeInstanceOf(File)
      expect(result.name).toBe('test.jpg')
      expect(result.type).toBe('image/jpeg')

      // Check that canvas was set to original dimensions
      expect(mockCanvas.width).toBe(100)
      expect(mockCanvas.height).toBe(100)
    }, 15000)

    it('should handle tall images correctly', async () => {
      const mockFile = new File(['mock data'], 'test.jpg', {
        type: 'image/jpeg'
      })

      // Mock a tall image (300x600)
      mockImage.width = 300
      mockImage.height = 600

      const result = await resizeImageForAvatar(mockFile, 200, 0.8)

      expect(result).toBeInstanceOf(File)
      expect(result.name).toBe('test.jpg')
      expect(result.type).toBe('image/jpeg')

      // Check that canvas was set to correct dimensions
      expect(mockCanvas.width).toBe(100) // 300 * (200/600) = 100
      expect(mockCanvas.height).toBe(200)
    }, 15000)

    it('should handle wide images correctly', async () => {
      const mockFile = new File(['mock data'], 'test.jpg', {
        type: 'image/jpeg'
      })

      // Mock a wide image (600x300)
      mockImage.width = 600
      mockImage.height = 300

      const result = await resizeImageForAvatar(mockFile, 200, 0.8)

      expect(result).toBeInstanceOf(File)
      expect(result.name).toBe('test.jpg')
      expect(result.type).toBe('image/jpeg')

      // Check that canvas was set to correct dimensions
      expect(mockCanvas.width).toBe(200)
      expect(mockCanvas.height).toBe(100) // 300 * (200/600) = 100
    }, 15000)
  })
})
