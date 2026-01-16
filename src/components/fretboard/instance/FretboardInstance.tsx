import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from 'store'
import { WidgetContainer, type WidgetItem } from 'components'
import { Fretboard } from 'components'
import { GuitarScaleVisualizerHeader } from './header'
import { addInstance, removeInstance, updateInstancesOrder } from 'store'

export function FretboardInstance() {
  const dispatch = useDispatch()
  const instances = useSelector((state: RootState) => state.guitar.instances)

  useEffect(() => {
    // Add initial instances if none exist
    if (Object.keys(instances).length === 0) {
      dispatch(addInstance('instance-1'))
      dispatch(addInstance('instance-2'))
      dispatch(addInstance('instance-3'))
    }
  }, [dispatch, instances])

  const handleDelete = (id: string) => {
    if (Object.keys(instances).length > 1) {
      // Prevent deleting the last instance
      dispatch(removeInstance(id))
    }
  }

  const handleDragEnd = (result: DropResult) => {
    const { source, destination } = result

    // Dropped outside the list
    if (!destination) {
      return
    }

    // Don't do anything if dropped in the same place
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    // Get the ordered list of instance IDs
    const orderedIds = Object.keys(instances)

    // Remove the dragged item from its position and insert it at the new position
    const [movedId] = orderedIds.splice(source.index, 1)
    orderedIds.splice(destination.index, 0, movedId)

    // Create a new instances object with the updated order
    const reorderedInstances = orderedIds.reduce(
      (acc, id) => {
        acc[id] = instances[id]
        return acc
      },
      {} as typeof instances
    )

    // Update the Redux state with the new order
    dispatch(updateInstancesOrder(reorderedInstances))
  }

  // Convert instances to WidgetItem format
  const widgets: WidgetItem[] = Object.keys(instances).map(id => ({
    id,
    resourceType: 'fretboard',
    title: `Fretboard ${id.split('-')[1] || id}`,
    content: <Fretboard id={id} />
  }))

  return (
    <div>
      <GuitarScaleVisualizerHeader />
      <WidgetContainer
        widgets={widgets}
        enableDragDrop={true}
        onDeleteWidget={handleDelete}
        onReorderWidgets={(reorderedWidgets) => {
          // Convert back to the expected format for Redux
          const reorderedInstances = reorderedWidgets.reduce(
            (acc, widget) => {
              acc[widget.id] = instances[widget.id]
              return acc
            },
            {} as typeof instances
          )
          dispatch(updateInstancesOrder(reorderedInstances))
        }}
        maxWidth="2500px"
        containerPadding={{ xs: 2, sm: 3, md: 4 }}
      />
    </div>
  )
}
