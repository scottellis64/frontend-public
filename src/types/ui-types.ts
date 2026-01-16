import React from 'react'

import { ResourceContentType, ResourceTypeName } from '@fretstop/types'

// Breadcrumb types
export interface BreadcrumbItem {
  label: string
  href?: string
  onClick?: () => void
  icon?: React.ReactNode
}

// Avatar types
export type AvatarStyle =
  | 'avataaars'
  | 'bottts'
  | 'identicon'
  | 'initials'
  | 'lorelei'
  | 'micah'
  | 'miniavs'
  | 'personas'
  | 'shapes'
  | 'thumbs'

// Widget types
export type WidgetLayoutType = 'tab' | 'stack' | 'minimal'

// Content type option for dropdowns
export interface ContentTypeOption {
  resourceContentType: ResourceContentType
  resourceType: ResourceTypeName
  label: string
  icon: React.ReactNode
  description?: string
}
