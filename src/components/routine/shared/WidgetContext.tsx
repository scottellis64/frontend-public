import { createContext, useContext } from 'react'
import { WidgetLayoutType } from 'types'

export interface WidgetContextType {
  layout: WidgetLayoutType
  onLayoutChange?: (layout: WidgetLayoutType) => void
}

const WidgetContext = createContext<WidgetContextType | null>(null)

export interface WidgetProviderProps {
  children: React.ReactNode
  layoutType: WidgetLayoutType
  isEditing?: boolean
  onConfigure?: (widgetId: string) => void
  onInfo?: (widgetId: string) => void
  onRemove?: (widgetId: string) => void
}

export const WidgetProvider: React.FC<WidgetProviderProps> = ({
  children,
  layoutType
}) => {
  const contextValue: WidgetContextType = {
    layout: layoutType,
    onLayoutChange: _layout => {
      // This function is not used in the current context,
      // but it's part of the interface.
    }
  }

  return (
    <WidgetContext.Provider value={contextValue}>
      {children}
    </WidgetContext.Provider>
  )
}

export const useWidgetContext = (): WidgetContextType => {
  const context = useContext(WidgetContext)
  if (!context) {
    // Return default context when not within a provider
    return {
      layout: 'stack',
      onLayoutChange: _layout => {
        // This function is not used in the current context,
        // but it's part of the interface.
      }
    }
  }
  return context
}
