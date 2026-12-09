import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

// Unit tests cover the code that has no need of a browser or a running
// server: content rules, the inquiry contract and its delivery, small helpers.
export default defineConfig({
  resolve: {
    alias: {
      '#content': path('./content'),
      '#shared': path('./shared'),
      '~': path('./app'),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})
