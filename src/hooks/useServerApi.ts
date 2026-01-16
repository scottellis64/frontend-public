import { useState, useEffect, useCallback } from 'react'

import { Scale } from 'types'

import config from 'src/config'

const API_BASE_URL = config.apiGateway.URL

export const useServerApi = () => {
  const [scales, setScales] = useState<Scale[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchScales = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/scales`)
      if (!response.ok) {
        throw new Error('Failed to fetch scales')
      }
      const data = await response.json()
      setScales(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchScales()
  }, [fetchScales])

  return {
    scales,
    loading,
    error,
    refetch: fetchScales
  }
}
