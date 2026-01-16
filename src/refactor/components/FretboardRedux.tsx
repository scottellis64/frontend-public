import {
  useNotationState,
  usePatternGeometry,
  useScaleOrArpeggio
} from '../hooks'
import { RefactorFretboard } from './RefactorFretboard'

interface FretboardReduxProps {
  id: string
  height?: number
  fretWidth?: number
  guitarNutWidth?: number
}

export function FretboardRedux({
  id,
  height = 150,
  fretWidth = 2,
  guitarNutWidth = 10
}: FretboardReduxProps) {
  const {
    rootPitchClass,
    useNashville,
    showFretNumbers,
    patternKind,
    tonality,
    scaleType,
    mode,
    modeEnabled,
    orientation,
    handedness,
    setGeometry: setPatternGeometryId
  } = useNotationState()
  const geometry = usePatternGeometry()
  const { scaleDefinition } = useScaleOrArpeggio()

  const handleGeometryChange = (geometryId: string | null) => {
    setPatternGeometryId(geometryId as any)
  }

  return (
    <RefactorFretboard
      id={id}
      height={height}
      fretWidth={fretWidth}
      guitarNutWidth={guitarNutWidth}
      rootPitchClass={rootPitchClass}
      useNashville={useNashville}
      showFretNumbers={showFretNumbers}
      patternKind={patternKind}
      tonality={tonality}
      scaleType={scaleType}
      mode={mode}
      modeEnabled={modeEnabled}
      orientation={orientation}
      handedness={handedness}
      geometry={geometry}
      scaleDefinition={scaleDefinition}
      onGeometryChange={handleGeometryChange}
    />
  )
}
