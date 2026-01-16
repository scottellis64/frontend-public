/**
 * WidgetContainer Component
 *
 * A generic wrapper for resource-driven widgets that provides:
 * - Grid layout with optional drag and drop reordering
 * - Individual widget containers with delete/configure buttons
 * - Configurable layout and styling
 *
 * Usage:
 * <WidgetContainer
 *   widgets={[
 *     { id: '1', resourceType: 'fretboard', content: <Fretboard id="1" /> },
 *     { id: '2', resourceType: 'video', content: <VideoPlayer id="2" /> }
 *   ]}
 *   onDeleteWidget={(id) => console.log('Delete', id)}
 *   onConfigureWidget={(id) => console.log('Configure', id)}
 *   onReorderWidgets={(widgets) => console.log('Reorder', widgets)}
 *   enableDragDrop={true}
 * />
 */

import React from 'react'
import { Box, Container, IconButton } from '@mui/material'
import { Settings as SettingsIcon, Delete as DeleteIcon } from '@mui/icons-material'
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult
} from '@hello-pangea/dnd'

export interface WidgetItem {
  /** Unique identifier for the widget */
  id: string
  /** Resource type (e.g., 'fretboard', 'video', 'audio', 'pdf', 'chord_chart') */
  resourceType: string
  /** The widget content/component to render */
  content: React.ReactNode
  /** Optional title for the widget */
  title?: string
  /** Optional subtitle/description */
  subtitle?: string
}

export interface WidgetContainerProps {
  /** Array of widgets to display */
  widgets: WidgetItem[]
  /** Callback when a widget should be deleted */
  onDeleteWidget?: (widgetId: string) => void
  /** Callback when a widget should be configured */
  onConfigureWidget?: (widgetId: string) => void
  /** Callback when widgets are reordered via drag and drop */
  onReorderWidgets?: (widgets: WidgetItem[]) => void
  /** Whether to enable drag and drop reordering */
  enableDragDrop?: boolean
  /** Number of columns in the grid (default: auto-fill) */
  columns?: number
  /** Minimum width for each widget */
  minWidgetWidth?: number
  /** Maximum width for each widget */
  maxWidgetWidth?: number
  /** Container max width (default: '2500px') */
  maxWidth?: string
  /** Container padding */
  containerPadding?: { xs?: number; sm?: number; md?: number }
  /** Custom CSS class for the container */
  className?: string
  /** Custom styles for the container */
  sx?: any
}

export const WidgetContainer: React.FC<WidgetContainerProps> = ({
  widgets,
  onDeleteWidget,
  onConfigureWidget,
  onReorderWidgets,
  enableDragDrop = false,
  columns,
  minWidgetWidth = 667,
  maxWidgetWidth = 800,
  maxWidth = '2500px',
  containerPadding = { xs: 2, sm: 3, md: 4 },
  className,
  sx
}) => {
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

    // Reorder the widgets array
    const reorderedWidgets = [...widgets]
    const [movedWidget] = reorderedWidgets.splice(source.index, 1)
    reorderedWidgets.splice(destination.index, 0, movedWidget)

    // Call the callback with the new order
    onReorderWidgets?.(reorderedWidgets)
  }

  const renderWidgetGrid = () => {
    const gridContent = (
      <Box
        className={`widget-container-grid ${className || ''}`}
        sx={{
          mt: 4,
          display: 'grid',
          gridTemplateColumns: columns
            ? `repeat(${columns}, 1fr)`
            : `repeat(auto-fill, minmax(min(100%, ${minWidgetWidth}px), 1fr))`,
          gap: 2,
          gridAutoFlow: 'dense',
          '& > *': {
            minHeight: 'fit-content',
            minWidth: { xs: '467px', sm: '600px', md: `${minWidgetWidth}px` },
            width: '100%',
            breakInside: 'avoid'
          },
          justifyItems: 'center',
          margin: '0 auto',
          ...sx
        }}
      >
        {widgets.map((widget, index) => {
          const widgetContent = (
            <Box
              sx={{
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: 2,
                boxShadow: 1,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: 'translateZ(0)',
                '&:hover': {
                  boxShadow: 8,
                  transform: 'translateY(-4px)',
                  '& .widget-controls': {
                    opacity: 1
                  }
                },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                width: '100%',
                maxWidth: `${maxWidgetWidth}px`,
                position: 'relative',
                cursor: 'default'
              }}
            >
              {/* Widget Controls */}
              <Box
                className="widget-controls"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  display: 'flex',
                  gap: 0.5,
                  opacity: 0,
                  transition: 'opacity 0.2s ease-in-out',
                  zIndex: 1
                }}
              >
                {onConfigureWidget && (
                  <IconButton
                    onClick={() => onConfigureWidget(widget.id)}
                    sx={{
                      backgroundColor: 'rgba(0, 0, 0, 0.1)',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.2)'
                      }
                    }}
                    size='small'
                    aria-label={`configure ${widget.resourceType} widget`}
                  >
                    <SettingsIcon fontSize="small" />
                  </IconButton>
                )}
                {onDeleteWidget && (
                  <IconButton
                    onClick={() => onDeleteWidget(widget.id)}
                    sx={{
                      backgroundColor: 'rgba(0, 0, 0, 0.1)',
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.2)'
                      }
                    }}
                    size='small'
                    aria-label={`delete ${widget.resourceType} widget`}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>

              {/* Widget Header (optional) */}
              {(widget.title || widget.subtitle) && (
                <Box sx={{ mb: 2, flexShrink: 0 }}>
                  {widget.title && (
                    <Box sx={{ typography: 'h6', mb: widget.subtitle ? 0.5 : 0 }}>
                      {widget.title}
                    </Box>
                  )}
                  {widget.subtitle && (
                    <Box sx={{ typography: 'body2', color: 'text.secondary' }}>
                      {widget.subtitle}
                    </Box>
                  )}
                </Box>
              )}

              {/* Widget Content */}
              <Box sx={{ flex: 1, overflow: 'hidden' }}>
                {widget.content}
              </Box>
            </Box>
          )

          // Only wrap in Draggable if drag and drop is enabled
          return enableDragDrop ? (
            <Draggable
              key={widget.id}
              draggableId={widget.id}
              index={index}
            >
              {(provided, snapshot) => (
                <Box
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  {...provided.dragHandleProps}
                  sx={{
                    cursor: snapshot.isDragging ? 'grabbing' : 'grab',
                    ...(snapshot.isDragging && {
                      opacity: 0.8,
                      pointerEvents: 'none',
                      transform: 'rotate(2deg)'
                    })
                  }}
                >
                  {widgetContent}
                </Box>
              )}
            </Draggable>
          ) : (
            <div key={widget.id}>
              {widgetContent}
            </div>
          )
        })}
      </Box>
    )

    if (enableDragDrop) {
      return (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId='widgets' direction='horizontal'>
            {provided => (
              <Box
                {...provided.droppableProps}
                ref={provided.innerRef}
                sx={{ width: '100%' }}
              >
                {gridContent}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </DragDropContext>
      )
    }

    return gridContent
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        maxWidth,
        px: containerPadding,
        py: 4
      }}
    >
      {widgets.length > 0 ? (
        renderWidgetGrid()
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          <Box sx={{ typography: 'h6', mb: 1 }}>No widgets yet</Box>
          <Box sx={{ typography: 'body2' }}>
            Add some widgets to get started
          </Box>
        </Box>
      )}
    </Container>
  )
}