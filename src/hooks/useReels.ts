import { useState, useEffect, useCallback } from 'react'
import config from 'src/config'

export const useReels = () => {
  const [reels, setReels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchReels = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${config.apiGateway.URL}${config.SERVER.ENDPOINTS.REELS}`
      )
      if (!response.ok) throw new Error('Failed to fetch reels')
      const data: any = await response.json()
      setReels(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [])

  const downloadReel = useCallback(async (url: string, title?: string) => {
    try {
      const response = await fetch(
        `${config.apiGateway.URL}${config.SERVER.ENDPOINTS.REELS}/download`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, title })
        }
      )
      if (!response.ok) throw new Error('Failed to download reel')
      const data: any = await response.json()
      setReels(prev => [...prev, data.data])
      return data.data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download reel')
      throw err
    }
  }, [])

  useEffect(() => {
    fetchReels()
  }, [fetchReels])

  return {
    reels,
    loading,
    error,
    refetch: fetchReels,
    downloadReel
  }
}
