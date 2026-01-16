// Export all reducers
export { default as guitarReducer } from './guitar'
export { default as authReducer } from './auth'
export { default as audioReducer } from './audio'
export { default as routineReducer } from './routine'
export { default as videoReducer } from './video'
export { default as notationReducer } from './notation'

// Export all actions and thunks
export * from './audio'
export * from './guitar'
export * from './auth'
export * from './routine'

// Avoid name collisions with guitar actions; export notation actions with alias.
export {
  setRootPitchClass,
  setScaleType as setNotationScaleType,
  setPatternKind,
  setPatternGeometryId,
  setArpeggioType,
  setUseNashville as setNotationUseNashville,
  resetNotationState
} from './notation/notation-slice'

// Export video actions with specific names to avoid conflicts
export {
  setLoading as setVideoLoading,
  setVideos,
  addVideo,
  updateVideo,
  removeVideo,
  addDownloadJob,
  removeDownloadJob,
  updateDownloadJob,
  clearCompletedDownloads,
  setTagsLoading,
  setTagStats,
  updateTagStatsFromVideoChange,
  setError as setVideoError,
  clearError as clearVideoError,
  resetVideoState
} from './video/video-slice'

export {
  fetchVideos,
  fetchVideoTagStats,
  refreshVideos,
  refreshTagStats,
  deleteVideo,
  refreshVideoData
} from './video/thunks'
