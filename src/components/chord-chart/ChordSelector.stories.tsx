import type { Meta, StoryObj } from '@storybook/react'
import { ThemeProvider } from '@mui/material'
import { defaultTheme } from 'themes'
import { ChordSelector } from './ChordSelector'
import React from 'react'
import { ChordsDbChord } from './utils'
import { ChordData } from './ChordChart'

const meta: Meta<typeof ChordSelector> = {
  title: 'Components/ChordSelector',
  component: ChordSelector,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A chord selector component that allows users to choose root notes and chord types, displaying the resulting chord diagram using the ChordChart component.'
      }
    }
  },
  tags: ['autodocs'],
  decorators: [
    Story => (
      <ThemeProvider theme={defaultTheme}>
        <div
          style={{
            padding: '2rem',
            borderRadius: '8px',
            maxWidth: '800px'
          }}
        >
          <Story />
        </div>
      </ThemeProvider>
    )
  ]
}

export default meta
type Story = StoryObj<typeof ChordSelector>

export const Default: Story = {
  args: {},
  parameters: {
    docs: {
      description: {
        story:
          'Default chord selector with guitar instrument, starting with C major chord.'
      }
    }
  }
}

export const WithCallback: Story = {
  render: () => {
    const [selectedChord, setSelectedChord] = React.useState<{
      name: string
      frets: number[]
      fingers: number[]
    } | null>(null)

    const handleChordChange = React.useCallback(
      (chordInfo: ChordsDbChord, chordData: ChordData) => {
        if (chordInfo && chordData) {
          setSelectedChord({
            name: `${chordInfo.key}${chordInfo.suffix}`,
            frets: chordData.frets,
            fingers: chordData.fingers
          })
        } else {
          setSelectedChord(null)
        }
      },
      []
    )

    return (
      <div>
        <ChordSelector
          onChordChange={(chordInfo, chordData) =>
            handleChordChange(
              chordInfo as ChordsDbChord,
              chordData as ChordData
            )
          }
        />
        {selectedChord && (
          <div
            style={{
              marginTop: '2rem',
              padding: '1rem',
              backgroundColor: '#f5f5f5',
              borderRadius: '8px'
            }}
          >
            <h4>Selected Chord Details:</h4>
            <p>
              <strong>Name:</strong> {selectedChord.name}
            </p>
            <p>
              <strong>Frets:</strong> {selectedChord.frets.join(' ')}
            </p>
            <p>
              <strong>Fingers:</strong> {selectedChord.fingers.join(' ')}
            </p>
          </div>
        )}
      </div>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          'Chord selector with callback that displays chord details when selection changes.'
      }
    }
  }
}

