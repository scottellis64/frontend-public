import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AvatarRenderer } from './AvatarRenderer'

// Mock URL.createObjectURL for File tests
Object.defineProperty(URL, 'createObjectURL', {
  value: vi.fn(() => 'mocked-url'),
  writable: true
})

// Mock the Avatar component
vi.mock('./Avatar', () => ({
  Avatar: ({ seed, avatarStyle }: any) => (
    <div data-testid='dicebear-avatar'>
      {`Dicebear: ${avatarStyle} with seed ${seed}`}
    </div>
  ),
  default: ({ seed, avatarStyle }: any) => (
    <div data-testid='dicebear-avatar'>
      {`Dicebear: ${avatarStyle} with seed ${seed}`}
    </div>
  )
}))

describe('AvatarRenderer', () => {
  describe('plain avatar configuration objects', () => {
    it('should render Dicebear avatar for plain config objects', () => {
      const avatarConfig = {
        seed: 'test-seed',
        style: 'avataaars',
        options: {
          backgroundColor: ['b6e3f4'],
          mouth: ['smile']
        }
      }

      render(<AvatarRenderer avatar={avatarConfig} fallback='T' size={40} />)

      expect(screen.getByTestId('dicebear-avatar')).toBeInTheDocument()
      expect(
        screen.getByText('Dicebear: avataaars with seed test-seed')
      ).toBeInTheDocument()
    })

    it('should handle plain config objects with minimal properties', () => {
      const avatarConfig = {
        seed: 'minimal',
        style: 'personas'
      }

      render(<AvatarRenderer avatar={avatarConfig} fallback='M' size={40} />)

      expect(screen.getByTestId('dicebear-avatar')).toBeInTheDocument()
      expect(
        screen.getByText('Dicebear: personas with seed minimal')
      ).toBeInTheDocument()
    })

    it('should not render Dicebear avatar for objects without seed and style', () => {
      const invalidConfig = {
        someOtherProperty: 'value'
      }

      render(<AvatarRenderer avatar={invalidConfig} fallback='F' size={40} />)

      // Should fall back to the default MUI avatar with fallback text
      expect(screen.queryByTestId('dicebear-avatar')).not.toBeInTheDocument()
      expect(screen.getByText('F')).toBeInTheDocument()
    })
  })

  describe('existing functionality', () => {
    it('should handle File objects', () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

      render(<AvatarRenderer avatar={file} fallback='F' size={40} />)

      // Should render MUI avatar with object URL
      const avatar = screen.getByRole('img')
      expect(avatar).toBeInTheDocument()
      expect(avatar).toHaveAttribute('src', 'mocked-url')
    })

    it('should handle URL strings', () => {
      render(
        <AvatarRenderer
          avatar='https://example.com/avatar.jpg'
          fallback='U'
          size={40}
        />
      )

      const avatar = screen.getByRole('img')
      expect(avatar).toBeInTheDocument()
      expect(avatar).toHaveAttribute('src', 'https://example.com/avatar.jpg')
    })

    it('should handle JSON strings', () => {
      const jsonConfig = JSON.stringify({
        seed: 'json-seed',
        style: 'bottts',
        options: { backgroundColor: ['ffdfbf'] }
      })

      render(<AvatarRenderer avatar={jsonConfig} fallback='J' size={40} />)

      expect(screen.getByTestId('dicebear-avatar')).toBeInTheDocument()
      expect(
        screen.getByText('Dicebear: bottts with seed json-seed')
      ).toBeInTheDocument()
    })
  })
})
