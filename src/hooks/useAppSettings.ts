import { useCallback } from 'react'
import config from 'src/config'

export const useAppSettings = () => {
  const getServerUrl = useCallback(() => {
    const url = new URL(config.apiGateway.URL)
    return {
      protocol: url.protocol,
      host: url.hostname,
      port: url.port || (url.protocol === 'https:' ? '443' : '80')
    }
  }, [])

  const getFfmpegUrl = useCallback(() => {
    const url = new URL(config.apiGateway.URL)
    return {
      protocol: url.protocol,
      host: url.hostname,
      port: url.port || (url.protocol === 'https:' ? '443' : '80')
    }
  }, [])

  return {
    server: getServerUrl(),
    ffmpeg: getFfmpegUrl()
  }
}
