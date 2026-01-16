import { ResourceManifest } from '@fretstop/types'
import { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { RoutineState } from 'src/types'
import { AppDispatch, RootState, fetchRoutine } from 'store'

export interface UseRoutineReturn {
  routine: ResourceManifest
  loading: boolean
  error: string | null
  getRoutine: (id: number) => Promise<void>
}

export function useRoutine(resourceId: number): UseRoutineReturn {
  const dispatch = useDispatch<AppDispatch>()

  const routineState: RoutineState = useSelector(
    (state: RootState) => state.routine
  )
  const { routines, loading, error } = routineState

  const routine = routines[resourceId] || null

  const fetchRoutineData = useCallback(async () => {
    if (resourceId) {
      try {
        await dispatch(fetchRoutine(resourceId)).unwrap()
      } catch (error) {
        console.error('Error fetching routine:', error)
      }
    }
  }, [dispatch, resourceId])

  useEffect(() => {
    fetchRoutineData()
  }, [fetchRoutineData])

  return {
    routine,
    loading,
    error,
    getRoutine: fetchRoutineData
  }
}
