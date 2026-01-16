import type { Meta, StoryObj } from '@storybook/react'
import {
  Avatar,
  AvataaarsAvatar,
  BotttsAvatar,
  IdenticonAvatar,
  InitialsAvatar,
  LoreleiAvatar,
  MicahAvatar,
  PersonasAvatar
} from './Avatar'
import AvatarDemo from './AvatarDemo'
import AvatarUsage from './AvatarUsage'
import AvatarIntegrationDemo from './AvatarIntegrationDemo'
import AvatarCustomizationDemo from './AvatarCustomizationDemo'

const meta: Meta<typeof Avatar> = {
  title: 'Components/Avatar',
  component: Avatar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A flexible avatar component that supports multiple styles from the Dicebear library. Each avatar is generated consistently based on a seed value.'
      }
    }
  },
  argTypes: {
    seed: {
      control: 'text',
      description: 'Seed value for generating consistent avatars'
    },
    avatarStyle: {
      control: 'select',
      options: [
        'avataaars',
        'bottts',
        'identicon',
        'initials',
        'lorelei',
        'micah',
        'personas',
        'shapes',
        'thumbs'
      ],
      description: 'Style of the avatar'
    },
    size: {
      control: { type: 'range', min: 16, max: 200, step: 8 },
      description: 'Size of the avatar in pixels'
    },
    options: {
      control: 'object',
      description: 'Custom options for avatar generation'
    },
    fallback: {
      control: 'text',
      description: 'Fallback text when avatar generation fails'
    }
  },
  tags: ['autodocs']
}

export default meta
type Story = StoryObj<typeof Avatar>

// Basic stories for individual avatar styles
export const Avataaars: Story = {
  args: {
    seed: 'john',
    avatarStyle: 'avataaars',
    size: 64
  }
}

export const Bottts: Story = {
  args: {
    seed: 'jane',
    avatarStyle: 'bottts',
    size: 64
  }
}

export const Identicon: Story = {
  args: {
    seed: 'alex',
    avatarStyle: 'identicon',
    size: 64
  }
}

export const Initials: Story = {
  args: {
    seed: 'sam',
    avatarStyle: 'initials',
    size: 64
  }
}

export const Lorelei: Story = {
  args: {
    seed: 'morgan',
    avatarStyle: 'lorelei',
    size: 64
  }
}

export const Micah: Story = {
  args: {
    seed: 'taylor',
    avatarStyle: 'micah',
    size: 64
  }
}

export const Personas: Story = {
  args: {
    seed: 'casey',
    avatarStyle: 'personas',
    size: 64
  }
}

// Different sizes
export const DifferentSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <Avatar seed='demo' avatarStyle='avataaars' size={32} />
      <Avatar seed='demo' avatarStyle='avataaars' size={48} />
      <Avatar seed='demo' avatarStyle='avataaars' size={64} />
      <Avatar seed='demo' avatarStyle='avataaars' size={80} />
      <Avatar seed='demo' avatarStyle='avataaars' size={96} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Avatars can be displayed in various sizes from 16px to 200px.'
      }
    }
  }
}

// Convenience components
export const ConvenienceComponents: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <AvataaarsAvatar seed='user1' size={48} />
      <BotttsAvatar seed='user2' size={48} />
      <IdenticonAvatar seed='user3' size={48} />
      <InitialsAvatar seed='user4' size={48} />
      <LoreleiAvatar seed='user5' size={48} />
      <MicahAvatar seed='user6' size={48} />
      <PersonasAvatar seed='user7' size={48} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Convenience components are available for each avatar style, providing a simpler API.'
      }
    }
  }
}

// Custom options
export const CustomOptions: Story = {
  args: {
    seed: 'custom',
    avatarStyle: 'avataaars',
    size: 64,
    options: {
      backgroundColor: ['b6e3f4', 'c0aede', 'ffdfbf'],
      mouth: ['smile', 'laughing'],
      eyes: ['happy', 'wink']
    }
  },
  parameters: {
    docs: {
      description: {
        story:
          'You can pass custom options to customize the avatar appearance with specific colors, mouth, and eye options.'
      }
    }
  }
}

// Fallback behavior
export const FallbackBehavior: Story = {
  args: {
    seed: '',
    avatarStyle: 'avataaars',
    size: 64,
    fallback: '?'
  },
  parameters: {
    docs: {
      description: {
        story:
          'When avatar generation fails (e.g., empty seed), it falls back to initials or a custom fallback.'
      }
    }
  }
}

// Demo story - shows all available styles
export const Demo: Story = {
  render: () => <AvatarDemo />,
  parameters: {
    docs: {
      description: {
        story:
          'Complete demo showing all available avatar styles with different seeds and sizes.'
      }
    }
  }
}

// Usage story - practical examples
export const Usage: Story = {
  render: () => <AvatarUsage />,
  parameters: {
    docs: {
      description: {
        story:
          'Practical usage examples showing how avatars can be used in real-world scenarios like user profiles, lists, comments, and team displays.'
      }
    }
  }
}

// Integration demo story - shows integration with profile editor
export const IntegrationDemo: Story = {
  render: () => <AvatarIntegrationDemo />,
  parameters: {
    docs: {
      description: {
        story:
          'Shows how the avatar selector is integrated into the profile editor and signup flow with music-themed options.'
      }
    }
  }
}

export const Customization: Story = {
  render: () => <AvatarCustomizationDemo />,
  parameters: {
    docs: {
      description: {
        story:
          'Showcase of the enhanced avatar customization features in the Profile Editor, including the new Customize tab with dynamic options.'
      }
    }
  }
}
