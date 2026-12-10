import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 20000,
    // Tests connect to the local MongoDB (see tests/setup.js). 30s covers a
    // cold daemon start + replica-set-less connect on slower machines.
    hookTimeout: 30000,
    // All test files share the same MongoDB database, and each file's
    // afterEach cleans all collections. Files MUST run sequentially — a
    // concurrent file's cleanup wipes users/events mid-test in another file,
    // which made the suite flaky (phantom 401/404/"user not found" failures).
    fileParallelism: false,
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    // Set NODE_ENV=test to disable rate limiting during tests
    env: {
      NODE_ENV: 'test',
    },
  },
})
