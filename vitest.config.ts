import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      src: path.resolve(__dirname, './src'),
      components: path.resolve(__dirname, './src/components'),
      controls: path.resolve(__dirname, './src/controls'),
      hooks: path.resolve(__dirname, './src/hooks'),
      pages: path.resolve(__dirname, './src/pages'),
      patterns: path.resolve(__dirname, './src/patterns'),
      store: path.resolve(__dirname, './src/store'),
      themes: path.resolve(__dirname, './src/themes'),
      types: path.resolve(__dirname, './src/types'),
      service: path.resolve(__dirname, './src/service'),
      utils: path.resolve(__dirname, './src/utils'),
      refactor: path.resolve(__dirname, './src/refactor'),
      '@fretstop/core': path.resolve(__dirname, '../core/src'),
      '@fretstop/db': path.resolve(__dirname, '../db/src'),
      '@fretstop/types': path.resolve(__dirname, '../types/src')
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/service/__tests__/setup/vitest.setup.ts'],
    globals: true,
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: [
        'coverage/**',
        'dist/**',
        '**/[.]**',
        'packages/*/test{,s}/**',
        '**/*.d.ts',
        'test{,s}/**',
        'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
        '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
        '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
        '**/__tests__/**',
        '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress}.*',
        '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}'
      ]
    }
  }
})
