import React from 'react'
import {
  Box,
  Typography,
  Breadcrumbs as MuiBreadcrumbs,
  Link
} from '@mui/material'
import {
  NavigateNext as NavigateNextIcon,
  Home as HomeIcon
} from '@mui/icons-material'
import { BreadcrumbItem } from 'types'

export interface BreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
  showHomeIcon?: boolean
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  className,
  showHomeIcon = false
}) => {
  const handleItemClick = (item: BreadcrumbItem) => {
    if (item.onClick) {
      item.onClick()
    }
  }

  return (
    <Box className={className} sx={{ display: 'flex', alignItems: 'center' }}>
      <MuiBreadcrumbs
        separator={<NavigateNextIcon fontSize='small' />}
        aria-label='breadcrumb'
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          const isFirst = index === 0

          return (
            <Box
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: isLast ? 'text.primary' : 'text.secondary',
                fontWeight: isLast ? 600 : 400
              }}
            >
              {isFirst && showHomeIcon && (
                <HomeIcon
                  sx={{
                    fontSize: '1.2rem',
                    mr: 0.5,
                    color: 'inherit'
                  }}
                />
              )}
              {item.icon && !isFirst && (
                <Box sx={{ mr: 0.5, display: 'flex', alignItems: 'center' }}>
                  {item.icon}
                </Box>
              )}
              {isLast ? (
                <Typography variant='body1' component='span'>
                  {item.label}
                </Typography>
              ) : (
                <Link
                  component='button'
                  variant='body1'
                  onClick={() => handleItemClick(item)}
                  sx={{
                    textDecoration: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    '&:hover': {
                      textDecoration: 'underline',
                      color: 'primary.main'
                    }
                  }}
                >
                  {item.label}
                </Link>
              )}
            </Box>
          )
        })}
      </MuiBreadcrumbs>
    </Box>
  )
}
