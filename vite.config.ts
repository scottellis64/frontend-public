import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { UserConfig as VitestConfig } from 'vitest/config'
import fs from 'fs'
import path from 'path'
import tsconfigPaths from 'vite-tsconfig-paths'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths({
      root: '../../'
    })
  ],
  server: {
    host: '0.0.0.0', // Allow connections from any IP
    port: 5173, // Default Vite port
    strictPort: true, // Fail if port is already in use
    https: {
      key: fs.readFileSync(
        path.resolve(__dirname, '../../ssl/localhost-key.pem')
      ),
      cert: fs.readFileSync(path.resolve(__dirname, '../../ssl/localhost.pem'))
    }, // Enable HTTPS for development (uses self-signed certificate)
    sourcemapIgnoreList: sourcePath => {
      return sourcePath.includes('node_modules/@coderline/alphatab')
    }
  },
  optimizeDeps: {
    include: ['react-pdf'],
    exclude: ['@coderline/alphatab']
  },
  worker: {
    format: 'es'
  },
  resolve: {
    alias: {
      // Workspace package aliases - point to source for Vite to compile as ESM
      '@fretstop/types': path.resolve(__dirname, '../types/src'),
      '@fretstop/core': path.resolve(__dirname, '../core/src'),
      '@fretstop/api': path.resolve(__dirname, '../api/src'),
      '@fretstop/db': path.resolve(__dirname, '../db/src'),
      '@fretstop/music-theory': path.resolve(__dirname, '../music-theory/src'),
      // Local aliases
      src: '/src',
      components: '/src/components',
      controls: '/src/controls',
      hooks: '/src/hooks',
      pages: '/src/pages',
      patterns: '/src/patterns',
      service: '/src/service',
      store: '/src/store',
      themes: '/src/themes',
      types: '/src/types',
      utils: '/src/utils',
      refactor: '/src/refactor'
    },
    extensions: [
      '.js',
      '.ts',
      '.jsx',
      '.tsx',
      '.json',
      '.index.ts',
      '.index.tsx'
    ]
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    include: ['**/*.{test,spec}.{js,ts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    },
    css: false
  },
  define: {
    'process.env': process.env,
    global: 'globalThis'
  },
  build: {
    rollupOptions: {
      external: id => {
        // Externalize Node.js modules that shouldn't be bundled for browser
        if (
          id.includes('sst/dist/resource.js') ||
          id === 'fs' ||
          id === 'crypto' ||
          id === 'path' ||
          id === 'process'
        ) {
          return true
        }
        return false
      },
      onwarn(warning, warn) {
        // Ignore source map warnings for alphaTab
        if (
          warning.code === 'SOURCEMAP_ERROR' &&
          warning.message.includes('alphatab')
        ) {
          return
        }
        warn(warning)
      }
    }
  }
} as VitestConfig)
