import type { AudioRegion } from 'types'

const STORAGE_KEY_PREFIX = 'audio_regions_'
const ZOOM_STORAGE_KEY_PREFIX = 'audio_zoom_'

/**
 * Get the localStorage key for a specific audio resource
 */
function getStorageKey(audioId: string): string {
  return `${STORAGE_KEY_PREFIX}${audioId}`
}

/**
 * Get the localStorage key for zoom level of a specific audio resource
 */
function getZoomStorageKey(audioId: string): string {
  return `${ZOOM_STORAGE_KEY_PREFIX}${audioId}`
}

/**
 * Save regions to localStorage for a specific audio resource
 */
export function saveRegionsToStorage(
  audioId: string,
  regions: AudioRegion[]
): void {
  try {
    const key = getStorageKey(audioId)
    const serialized = JSON.stringify(regions)
    localStorage.setItem(key, serialized)
  } catch (error) {
    console.error(
      `[Regions Storage] Failed to save regions for audio ${audioId}:`,
      error
    )
  }
}

/**
 * Load regions from localStorage for a specific audio resource
 */
export function loadRegionsFromStorage(audioId: string): AudioRegion[] {
  try {
    const key = getStorageKey(audioId)
    const stored = localStorage.getItem(key)

    if (!stored) {
      return []
    }

    const regions = JSON.parse(stored) as AudioRegion[]

    // Validate the parsed data
    if (!Array.isArray(regions)) {
      console.warn(
        `[Regions Storage] Invalid regions data for audio ${audioId}, expected array`
      )
      return []
    }

    // Validate each region has required properties
    const validRegions = regions.filter(region => {
      if (!region || typeof region !== 'object') return false
      if (typeof region.id !== 'string') return false
      if (typeof region.start !== 'number' || region.start < 0) return false
      if (typeof region.end !== 'number' || region.end <= region.start)
        return false
      if (typeof region.loop !== 'boolean') return false
      return true
    })

    if (validRegions.length !== regions.length) {
      console.warn(
        `[Regions Storage] Filtered out ${regions.length - validRegions.length} invalid regions for audio ${audioId}`
      )
    }
    return validRegions
  } catch (error) {
    console.error(
      `[Regions Storage] Failed to load regions for audio ${audioId}:`,
      error
    )
    return []
  }
}

/**
 * Remove regions from localStorage for a specific audio resource
 */
export function removeRegionsFromStorage(audioId: string): void {
  try {
    const key = getStorageKey(audioId)
    localStorage.removeItem(key)
  } catch (error) {
    console.error(
      `[Regions Storage] Failed to remove regions for audio ${audioId}:`,
      error
    )
  }
}

/**
 * Check if regions exist in localStorage for a specific audio resource
 */
export function hasStoredRegions(audioId: string): boolean {
  try {
    const key = getStorageKey(audioId)
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

/**
 * Get all audio IDs that have stored regions
 */
export function getAllStoredAudioIds(): string[] {
  try {
    const audioIds: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
        const audioId = key.substring(STORAGE_KEY_PREFIX.length)
        audioIds.push(audioId)
      }
    }
    return audioIds
  } catch (error) {
    console.error('[Regions Storage] Failed to get stored audio IDs:', error)
    return []
  }
}

/**
 * Save zoom level to localStorage for a specific audio resource
 */
export function saveZoomToStorage(audioId: string, zoomLevel: number): void {
  try {
    const key = getZoomStorageKey(audioId)
    localStorage.setItem(key, zoomLevel.toString())
  } catch (error) {
    console.error(
      `[Zoom Storage] Failed to save zoom level for audio ${audioId}:`,
      error
    )
  }
}

/**
 * Load zoom level from localStorage for a specific audio resource
 */
export function loadZoomFromStorage(audioId: string): number | null {
  try {
    const key = getZoomStorageKey(audioId)
    const stored = localStorage.getItem(key)

    if (!stored) {
      return null
    }

    const zoomLevel = parseFloat(stored)

    // Validate the zoom level
    if (isNaN(zoomLevel) || zoomLevel < 10 || zoomLevel > 1000) {
      console.warn(
        `[Zoom Storage] Invalid zoom level for audio ${audioId}: ${stored}`
      )
      return null
    }

    return zoomLevel
  } catch (error) {
    console.error(
      `[Zoom Storage] Failed to load zoom level for audio ${audioId}:`,
      error
    )
    return null
  }
}

/**
 * Remove zoom level from localStorage for a specific audio resource
 */
export function removeZoomFromStorage(audioId: string): void {
  try {
    const key = getZoomStorageKey(audioId)
    localStorage.removeItem(key)
  } catch (error) {
    console.error(
      `[Zoom Storage] Failed to remove zoom level for audio ${audioId}:`,
      error
    )
  }
}
