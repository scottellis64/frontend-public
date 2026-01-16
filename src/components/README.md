# Avatar Library

A rich set of customizable avatars powered by [Dicebear](https://www.dicebear.com/) and integrated
with Material-UI.

## Features

- **10+ Avatar Styles**: From cartoon characters to geometric patterns
- **Consistent Generation**: Same seed always produces the same avatar
- **Material-UI Integration**: Seamless integration with your existing MUI components
- **Customizable**: Size, colors, and style-specific options
- **Fallback Support**: Graceful fallback to initials when generation fails
- **TypeScript Support**: Full type safety

## Installation

The avatar library is already installed in your project:

```bash
npm install @dicebear/core @dicebear/collection
```

## Available Styles

| Style       | Description                 | Best For                     |
| ----------- | --------------------------- | ---------------------------- |
| `avataaars` | Cartoon-style human avatars | User profiles, social apps   |
| `bottts`    | Robot avatars               | Tech communities, gaming     |
| `identicon` | Geometric patterns          | Developer tools, dashboards  |
| `initials`  | Simple initials             | Professional apps, fallbacks |
| `lorelei`   | Abstract human-like         | Creative platforms           |
| `micah`     | Minimalist faces            | Clean, modern interfaces     |
| `miniavs`   | Tiny avatars                | Compact displays             |
| `personas`  | Diverse human avatars       | Inclusive applications       |
| `shapes`    | Geometric shapes            | Abstract, artistic           |
| `thumbs`    | Thumbprint-style            | Unique identifiers           |

## Basic Usage

```tsx
import { Avatar } from './components/Avatar';

// Basic usage
<Avatar seed="john" avatarStyle="avataaars" size={48} />

// With custom options
<Avatar
  seed="jane"
  avatarStyle="avataaars"
  size={64}
  options={{
    backgroundColor: ['b6e3f4', 'c0aede'],
    mouth: ['smile', 'laughing'],
    eyes: ['happy', 'wink'],
  }}
/>
```

## Convenience Components

For specific styles, you can use the convenience components:

```tsx
import {
  AvataaarsAvatar,
  BotttsAvatar,
  IdenticonAvatar,
  InitialsAvatar,
  LoreleiAvatar,
  MicahAvatar,
  PersonasAvatar
} from './components/Avatar';

// These are equivalent to using the main Avatar component with the specific style
<AvataaarsAvatar seed="user1" size={48} />
<BotttsAvatar seed="user2" size={48} />
<IdenticonAvatar seed="user3" size={48} />
```

## Props

### Avatar Component Props

| Prop          | Type                  | Default       | Description                                             |
| ------------- | --------------------- | ------------- | ------------------------------------------------------- |
| `seed`        | `string`              | `'default'`   | Seed for generating consistent avatars                  |
| `avatarStyle` | `AvatarStyle`         | `'avataaars'` | Style of the avatar                                     |
| `size`        | `number`              | `40`          | Size in pixels                                          |
| `options`     | `Record<string, any>` | `{}`          | Style-specific customization options                    |
| `fallback`    | `string`              | `undefined`   | Custom fallback text (defaults to first letter of seed) |
| `sx`          | `SxProps<Theme>`      | `{}`          | Material-UI sx prop for styling                         |

### Material-UI Avatar Props

All standard Material-UI Avatar props are supported (except `src` and `style` which are handled
internally).

## Style-Specific Options

Each avatar style has its own customization options. Here are some examples:

### Avataaars

```tsx
<Avatar
  seed='user'
  avatarStyle='avataaars'
  options={{
    backgroundColor: ["b6e3f4", "c0aede", "ffdfbf"],
    mouth: ["smile", "laughing", "tongue"],
    eyes: ["happy", "wink", "sleepy"],
    hair: ["short", "long", "bald"],
    hairColor: ["auburn", "black", "blonde"],
  }}
/>
```

### Bottts

```tsx
<Avatar
  seed='robot'
  avatarStyle='bottts'
  options={{
    backgroundColor: ["ffdfbf", "d1d4f9"],
    top: ["antenna", "horns", "lights"],
    faceColor: ["ffdbac", "f1c27d"],
  }}
/>
```

### Identicon

```tsx
<Avatar
  seed='identicon'
  avatarStyle='identicon'
  options={{
    backgroundColor: ["b6e3f4", "c0aede"],
    padding: 0.1,
  }}
/>
```

## Use Cases

### User Profiles

```tsx
<Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
  <AvataaarsAvatar seed={user.email} size={80} />
  <Box>
    <Typography variant='h6'>{user.name}</Typography>
    <Typography variant='body2'>{user.email}</Typography>
  </Box>
</Box>
```

### User Lists

```tsx
<List>
  {users.map(user => (
    <ListItem key={user.id}>
      <ListItemAvatar>
        <Avatar seed={user.email} avatarStyle='personas' size={40} />
      </ListItemAvatar>
      <ListItemText primary={user.name} secondary={user.email} />
    </ListItem>
  ))}
</List>
```

### Comments

```tsx
{
  comments.map(comment => (
    <Box key={comment.id} sx={{ display: "flex", gap: 2 }}>
      <IdenticonAvatar seed={comment.author} size={40} />
      <Box>
        <Typography variant='subtitle2'>{comment.author}</Typography>
        <Typography variant='body2'>{comment.text}</Typography>
      </Box>
    </Box>
  ))
}
```

### Team Display

```tsx
<Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
  {teamMembers.map((member, index) => (
    <Box
      key={member.id}
      sx={{
        position: "relative",
        marginLeft: index > 0 ? -1 : 0,
        zIndex: teamMembers.length - index,
      }}
    >
      <InitialsAvatar
        seed={member.name}
        size={40}
        sx={{ border: 2, borderColor: "background.paper" }}
      />
    </Box>
  ))}
</Box>
```

## Fallback Behavior

When avatar generation fails, the component automatically falls back to showing initials:

```tsx
// This will show "J" as fallback
<Avatar seed="john" avatarStyle="avataaars" />

// This will show "?" as fallback
<Avatar seed="" avatarStyle="avataaars" fallback="?" />
```

## Performance

- Avatars are generated client-side using SVG
- No external API calls required
- Consistent generation ensures the same avatar for the same seed
- Lightweight and fast

## Browser Support

- Modern browsers with SVG support
- React 18+
- Material-UI v7+

## Examples

See the demo components for more examples:

- `AvatarDemo.tsx` - Shows all available styles
- `AvatarUsage.tsx` - Practical usage examples

## Customization

You can extend the avatar component by:

1. Adding new styles from Dicebear
2. Creating custom fallback components
3. Adding animation or interaction effects
4. Implementing avatar selection UI

## Resources

- [Dicebear Documentation](https://www.dicebear.com/docs)
- [Material-UI Avatar](https://mui.com/material-ui/react-avatar/)
- [Available Dicebear Styles](https://www.dicebear.com/styles)
