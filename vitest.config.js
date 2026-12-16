/**
 * Vitest config for running the app's unit tests
 *
 * @module VitestConfig
 */

const ci = String(process.env.CI) === 'true' || false

export default {
  test: {
    cache: !ci,
    coverage: {
      // Only measure coverage for files changed since the last commit; in CI all files are always included
      changed: !ci,
      // Files and folders to exclude from coverage measurement entirely
      exclude: ['src/config/**', 'src/controllers/check.controller.js', 'test/**'],
      // Use V8's built-in coverage instrumentation
      provider: 'v8',
      // In CI emit lcov for SonarQube and cobertura for GitHub coverage; locally print a text summary to the terminal
      reporter: ci ? ['lcov', 'cobertura'] : ['text'],
      // Directory where lcov coverage reports are written
      reportsDirectory: 'coverage'
    },
    // Base directory to scan for test files. Specified to speed up test discovery. Project `include` globs are relative
    // to this
    dir: 'test',
    // Run tests in a plain Node.js environment with no browser globals
    environment: 'node',
    // Vitest globals (describe, it, expect, etc.) must be imported explicitly in each test file
    globals: false,
    // Module(s) to run once before all test suites. We use it to clean and seed the database. Not inherited by projects
    globalSetup: ['test/support/vitest/global-setup.js'],
    // Module(s) to run once after all test suites. We use it to ensure the database connection is closed
    globalTeardown: ['test/support/vitest/global-teardown.js'],
    // Maximum time in milliseconds allowed for a before/after hook to complete
    hookTimeout: 10000,
    // Share a single worker context across test files rather than isolating each file in its own module scope
    isolate: false,
    // Each entry is a separate Vitest project, allowing different runner settings per group of tests. Since Vitest 5
    // inline projects inherit the options set here (arrays such as `setupFiles` are concatenated, not overridden), so
    // only project-specific options should be set in them
    projects: [
      {
        // Tests with either no database interaction or the interaction is safe — can be run in parallel.
        // Move a folder here once all tests in it are free of state pollution in the DB
        test: {
          // Glob patterns (relative to `dir`) that select which test files belong to this project
          include: [
            'controllers/**/*.test.js',
            'lib/**/*.test.js',
            'plugins/**/*.test.js',
            'presenters/**/*.test.js',
            'requests/**/*.test.js',
            'services/address/**/*.test.js',
            'services/companies/**/*.test.js',
            'services/company-contacts/**/*.test.js',
            'services/data/**/*.test.js',
            'services/health/**/*.test.js',
            'services/licence-versions/**/*.test.js',
            'services/manage/**/*.test.js',
            'services/monitoring-stations/**/*.test.js',
            'services/plugins/**/*.test.js',
            'services/users/**/*.test.js',
            'validators/**/*.test.js'
          ],
          // In CI use 2 workers (GitHub actions have 2 cores) to avoid resource contention; locally use 50%
          maxWorkers: ci ? 2 : '50%',
          // Human-readable label for this project shown in the Vitest output
          name: 'parallel',
          // In CI use forked processes for safety; locally use threads for faster startup
          pool: ci ? 'forks' : 'threads',
          sequence: {
            // Run this project before the 'series' project (lower number runs first)
            groupOrder: 0
          }
        }
      },
      {
        // Any folder that contains at least one test that is affected by state pollution in the DB, for example, it
        // asserts a result is `equalTo()` yet the it may contain data from other tests.
        // Migrate a folder to the 'unit' project above once every test in it is free of direct DB interaction.
        test: {
          // Glob patterns (relative to `dir`) that select which test files belong to this project
          include: [
            'dal/**/*.test.js',
            'services/bill-licences/**/*.test.js',
            'services/bill-runs/**/*.test.js',
            'services/billing-accounts/**/*.test.js',
            'services/bills/**/*.test.js',
            'services/idm/**/*.test.js',
            'services/jobs/**/*.test.js',
            'services/licence-monitoring-stations/**/*.test.js',
            'services/licences/**/*.test.js',
            'services/notices/**/*.test.js',
            'services/notifications/**/*.test.js',
            'services/reports/**/*.test.js',
            'services/return-logs/**/*.test.js',
            'services/return-submissions/**/*.test.js',
            'services/return-versions/**/*.test.js',
            'services/search/**/*.test.js'
          ],
          // Force a single worker so tests run one at a time and cannot interfere with each other via the database
          maxWorkers: 1,
          // Human-readable label for this project shown in the Vitest output
          name: 'series',
          // Use forked processes to ensure each worker has a clean process boundary
          pool: 'forks',
          sequence: {
            // Run this project after the 'parallel' project (higher number runs later)
            groupOrder: 1
          }
        }
      }
    ],
    sequence: {
      shuffle: {
        // Randomise the order test files are run to surface hidden ordering dependencies
        files: true
      }
    },
    // Inline water-abstraction-engine so Vitest transforms it even though it lives in node_modules. Without this,
    // its module namespace exports are non-configurable in strict ESM and vi.spyOn() cannot intercept them in CI
    // (where water-abstraction-engine is a regular installed package). Inlining makes it behave like a local
    // module — the same reason vi.spyOn() works locally without this setting when water-abstraction-engine is
    // npm-linked.
    server: { deps: { inline: ['water-abstraction-engine'] } },
    // Module(s) to run once per test file before importing it. Used to add polyfills and test-level setup
    setupFiles: ['test/support/vitest/file-setup.js'],
    // Maximum time in milliseconds a single test is allowed to run before it is marked as timed out
    testTimeout: 10000,
    // Disable watch mode so the suite always runs to completion and exits
    watch: false
  }
}
