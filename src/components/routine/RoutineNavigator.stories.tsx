import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { RoutineNavigator } from './RoutineNavigator'
import { RoutineNavigatorSection } from 'types'

const meta: Meta<typeof RoutineNavigator> = {
  title: 'Components/Routine/RoutineNavigator',
  component: RoutineNavigator,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A navigation component for routine sections that displays a stack of clickable links with icons and titles.'
      }
    }
  },
  tags: ['autodocs'],
  argTypes: {
    sections: {
      control: 'object',
      description: 'Array of routine sections to display'
    },
    condensed: {
      control: 'boolean',
      description: 'Show the navigator in a more compact layout'
    },
    hideDescriptions: {
      control: 'boolean',
      description: 'Hide descriptions and show them on hover instead'
    }
  }
}

export default meta
type Story = StoryObj<typeof meta>

const sampleSections: RoutineNavigatorSection[] = [
  {
    id: 'intro',
    title: 'Introduction',
    icon: 'introduction',
    description:
      'Overview of what this routine provides and how to use it effectively.',
    isActive: true
  },
  {
    id: 'performance',
    title: 'Performance Video',
    icon: 'performance',
    description:
      'Watch the complete piece played at full speed to understand the goal.'
  },
  {
    id: 'technique',
    title: 'Technique Breakdown',
    icon: 'technique',
    description:
      'Detailed lessons on specific guitar techniques used in this piece.'
  },
  {
    id: 'practice',
    title: 'Practice Exercises',
    icon: 'practice',
    description:
      'Structured exercises to build the skills needed for this routine.'
  },
  {
    id: 'theory',
    title: 'Music Theory',
    icon: 'theory',
    description:
      'Understanding the musical concepts and theory behind this piece.'
  },
  {
    id: 'speed',
    title: 'Speed Building',
    icon: 'speed',
    description:
      'Gradual speed progression exercises to build up to full tempo.'
  }
]

const guitarLessonSections: RoutineNavigatorSection[] = [
  {
    id: 'overview',
    title: 'Lesson Overview',
    icon: 'introduction',
    description: "What you'll learn in this lesson and what to expect.",
    isActive: true
  },
  {
    id: 'demo',
    title: 'Full Demo',
    icon: 'performance',
    description: 'Complete demonstration of the technique or piece.'
  },
  {
    id: 'breakdown',
    title: 'Step-by-Step',
    icon: 'lesson',
    description: 'Detailed breakdown of each part with explanations.'
  },
  {
    id: 'exercises',
    title: 'Practice Exercises',
    icon: 'practice',
    description: 'Targeted exercises to master the technique.'
  },
  {
    id: 'tips',
    title: 'Pro Tips',
    icon: 'help',
    description: 'Advanced tips and common mistakes to avoid.'
  },
  {
    id: 'bonus',
    title: 'Bonus Material',
    icon: 'bonus',
    description: 'Additional content and variations to explore.'
  }
]

const emptySections: RoutineNavigatorSection[] = []

// Interactive wrapper component for stories
const InteractiveRoutineNavigator = ({
  sections: initialSections,
  ...props
}: { sections?: RoutineNavigatorSection[] } & Omit<
  React.ComponentProps<typeof RoutineNavigator>,
  'sections'
>) => {
  const [sections, setSections] = useState<RoutineNavigatorSection[]>(
    initialSections || []
  )

  const handleSectionClick = (sectionId: string) => {
    setSections((prevSections: RoutineNavigatorSection[]) =>
      prevSections.map((section: RoutineNavigatorSection) => ({
        ...section,
        isActive: section.id === sectionId
      }))
    )
  }

  return (
    <RoutineNavigator
      sections={sections}
      onSectionClick={handleSectionClick}
      {...props}
    />
  )
}

export const Default: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections
  }
}

export const Expanded: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections,
    condensed: false,
    hideDescriptions: false
  }
}

export const Condensed: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections,
    condensed: true
  }
}

export const HideDescriptions: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections,
    hideDescriptions: true
  }
}

export const CondensedHideDescriptions: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections,
    condensed: true,
    hideDescriptions: true
  }
}

export const GuitarLesson: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: guitarLessonSections
  }
}

export const GuitarLessonExpanded: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: guitarLessonSections,
    condensed: false,
    hideDescriptions: false
  }
}

export const GuitarLessonCondensed: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: guitarLessonSections,
    condensed: true
  }
}

export const Empty: Story = {
  args: {
    sections: emptySections
  }
}

export const CustomTitle: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: sampleSections.slice(0, 3)
  }
}

export const LongTitles: Story = {
  render: args => <InteractiveRoutineNavigator {...args} />,
  parameters: {
    actions: { disable: true }
  },
  args: {
    sections: [
      {
        id: 'very-long-title',
        title:
          'This is a very long section title that might wrap to multiple lines',
        icon: 'introduction',
        description:
          'This section has a very long title to test how the component handles text overflow and wrapping.',
        isActive: true
      },
      {
        id: 'another-long-one',
        title:
          'Another section with an extremely long title that should be handled gracefully',
        icon: 'performance',
        description:
          "Testing the component's ability to handle long text content without breaking the layout."
      }
    ]
  }
}
