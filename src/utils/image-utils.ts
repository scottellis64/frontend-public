/**
 * Utility functions for image processing, specifically for avatar images
 */

/**
 * Resizes an image to a specified size while maintaining aspect ratio
 * @param file - The original image file
 * @param maxSize - The maximum width/height (default: 200px for avatars)
 * @param quality - JPEG quality (0-1, default: 0.8)
 * @returns Promise<File> - A new File object with the resized image
 */
export const resizeImageForAvatar = async (
  file: File,
  maxSize: number = 200,
  quality: number = 0.8
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      // Calculate new dimensions while maintaining aspect ratio
      let { width, height } = img

      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width
          width = maxSize
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height
          height = maxSize
        }
      }

      // Set canvas dimensions
      canvas.width = width
      canvas.height = height

      // Draw the resized image
      ctx?.drawImage(img, 0, 0, width, height)

      // Convert to blob
      canvas.toBlob(
        blob => {
          if (blob) {
            // Create a new file with the resized image
            const resizedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            })
            resolve(resizedFile)
          } else {
            reject(new Error('Failed to resize image'))
          }
        },
        'image/jpeg',
        quality
      )
    }

    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }

    // Load the image from the file
    const reader = new FileReader()
    reader.onload = e => {
      img.src = e.target?.result as string
    }
    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Gets the file size in a human-readable format
 * @param bytes - File size in bytes
 * @returns string - Formatted file size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
