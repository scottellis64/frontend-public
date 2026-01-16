import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-interactions'
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {}
  },
  docs: {
    autodocs: 'tag'
  },
  viteFinal: async config => {
    // Add support for TypeScript decorators
    if (config.optimizeDeps) {
      config.optimizeDeps.exclude = [
        ...(config.optimizeDeps.exclude || []),
        'reflect-metadata'
      ]
    }

    // Configure esbuild for decorators
    if (!config.esbuild) {
      config.esbuild = {}
    }
    config.esbuild = {
      ...config.esbuild,
      target: 'es2020',
      tsconfigRaw: {
        compilerOptions: {
          experimentalDecorators: true,
          emitDecoratorMetadata: true,
          useDefineForClassFields: true
        }
      }
    }

    // Disable react-docgen
    if (config.plugins) {
      config.plugins = config.plugins.filter(
        plugin => !plugin.name?.includes('storybook:react-docgen')
      )
    }

    // Ensure path mappings work in Storybook
    if (!config.resolve) {
      config.resolve = {}
    }
    if (!config.resolve.alias) {
      config.resolve.alias = {}
    }

    // Add the same aliases as vite.config.ts
    config.resolve.alias = {
      ...config.resolve.alias,
      themes: '/src/themes',
      components: '/src/components',
      hooks: '/src/hooks',
      pages: '/src/pages',
      patterns: '/src/patterns',
      store: '/src/store',
      types: '/src/types',
      service: '/src/service',
      utils: '/src/utils'
    }

    return config
  }
}

export default config
