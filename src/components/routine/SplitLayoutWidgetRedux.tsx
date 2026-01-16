/**
 * SplitLayoutWidgetRedux Component
 *
 * Redux-connected wrapper for SplitLayoutWidget.
 * This wrapper is provided for consistency with the pattern, though SplitLayoutWidget
 * is already quite pure and manages only UI state internally.
 *
 * Usage:
 * <SplitLayoutWidgetRedux
 *   routineId={123}
 *   selectedSectionContent={sectionContent}
 *   widgets={widgets}
 *   onAddWidget={handleAddWidget}
 * />
 */

import { SplitLayoutWidget, SplitLayoutWidgetProps } from './SplitLayoutWidget'

export interface SplitLayoutWidgetReduxProps extends SplitLayoutWidgetProps {
  // Currently, this component doesn't add any Redux-specific functionality
  // but is provided for consistency with the architecture pattern
}

export function SplitLayoutWidgetRedux(props: SplitLayoutWidgetReduxProps) {
  // In the future, this could handle:
  // - Fetching widget data from Redux store
  // - Subscribing to widget updates
  // - Managing widget state synchronization
  // For now, it's a simple pass-through

  return <SplitLayoutWidget {...props} />
}
