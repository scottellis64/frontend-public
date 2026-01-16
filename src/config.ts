// Load environment variables
const config = {
  s3: {
    REGION: import.meta.env.VITE_REGION,
    MEDIA_BUCKET: import.meta.env.VITE_MEDIA_BUCKET,
    S3_CONFIG_SIZE_THRESHOLD: import.meta.env.VITE_S3_CONFIG_SIZE_THRESHOLD
  },
  apiGateway: {
    REGION: import.meta.env.VITE_REGION,
    URL: import.meta.env.VITE_API_URL
  },
  cognito: {
    REGION: import.meta.env.VITE_REGION,
    USER_POOL_ID: import.meta.env.VITE_USER_POOL_ID,
    APP_CLIENT_ID: import.meta.env.VITE_USER_POOL_CLIENT_ID,
    IDENTITY_POOL_ID: import.meta.env.VITE_IDENTITY_POOL_ID
  },
  websocket: {
    URL: import.meta.env.VITE_WEBSOCKET_URL
  },

  SERVER: {
    ENDPOINTS: {
      API: '/api',
      APP: '/api/app',
      FACEBOOK: '/api/fb',
      YOUTUBE: '/api/videos/youtube',
      REELS: '/api/reels',
      AUDIO: '/api/audio',
      VIDEOS: '/api/videos'
    }
  },

  // FFmpeg server API
  FFMPEG: {
    ENDPOINTS: {
      HEALTH: '/ping',
      CONVERSIONS: '/convert',
      YOUTUBE: '/youtube/download',
      FACEBOOK: '/facebook/download'
    }
  }
}

export type ApiConfig = typeof config
export default config
