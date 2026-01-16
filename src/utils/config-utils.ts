import { addInstance, setInstanceConfig } from 'store'

import {
  Note,
  ScaleType,
  DisplayType,
  ArpeggioType,
  ERelativePattern,
  CagedPattern
} from 'types'

/**
 * Utility function to sync fretboard configurations from content data to guitar state
 * @param content - The content object containing fretboard configuration
 * @param fretboardId - The ID for the fretboard instance
 * @param dispatch - Redux dispatch function
 */
export const syncFretboardConfig = (
  content: any,
  fretboardId: string,
  dispatch: any
) => {
  if (content.config?.config?.type === 'fretboard') {
    // Ensure the instance exists (this is safe - it won't recreate if it exists)
    dispatch(addInstance(fretboardId))

    const config = content.config.config

    if (config) {
      // Define the properties we want to sync and their type mappings
      const propertyMappings = {
        rootNote: (value: any) => value as Note,
        scaleType: (value: any) => value as ScaleType,
        displayType: (value: any) => value as DisplayType,
        arpeggioType: (value: any) => value as ArpeggioType,
        useNashville: (value: any) => Boolean(value),
        eRelativePattern: (value: any) => value as ERelativePattern,
        cagedPattern: (value: any) => value as CagedPattern,
        frets: (value: any) => Number(value) || 12,
        fretWidth: (value: any) => Number(value) || 2,
        showTriads: (value: any) => Boolean(value),
        isArpeggio: (value: any) => Boolean(value)
      }

      // Build instance config object by iterating over property mappings
      const instanceConfig: any = {}

      Object.entries(propertyMappings).forEach(([key, typeMapper]) => {
        if (config[key] !== undefined) {
          instanceConfig[key] = typeMapper(config[key])
        }
      })

      // Update the Redux state - this will trigger React re-renders automatically
      dispatch(setInstanceConfig({ id: fretboardId, config: instanceConfig }))
    }
  }
}

/**
 * Update fretboard configuration and trigger React re-renders through normal Redux state changes
 * This does NOT remove/re-add components - it just updates Redux state properly
 */
export const updateFretboardConfig = (
  fretboardId: string,
  content: any,
  dispatch: any
) => {
  // Simply sync the configuration - React will handle re-rendering when Redux state changes
  syncFretboardConfig(content, fretboardId, dispatch)
}
