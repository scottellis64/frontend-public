export const stopEditing = (state: any) => {
  const editingId = state.editingRoutineId
  state.editingRoutineId = null
  if (editingId) {
    delete state.editingContents[editingId]
  }
}
