import { configureStore } from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'
import {
  guitarReducer,
  authReducer,
  routineReducer,
  videoReducer,
  audioReducer,
  notationReducer
} from './reducers'

export const store = configureStore({
  reducer: {
    guitar: guitarReducer,
    auth: authReducer,
    routine: routineReducer,
    video: videoReducer,
    audio: audioReducer,
    notation: notationReducer
  },
  devTools: process.env.NODE_ENV === 'development' ? true : false // Re-enable DevTools in development
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Typed Redux hooks
export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
