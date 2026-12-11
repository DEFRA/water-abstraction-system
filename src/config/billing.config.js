/**
 * Config values used by src/services/bill-runs/ engines
 * @module BillingConfig
 */

// We import dotenv directly in each config file to support unit tests that depend on this subset of config.
// Importing dotenv in multiple places has no effect on the app when running for real.
import dotenv from 'water-abstraction-engine/wrappers/dotenv.wrapper.js'

dotenv.config()

export default {
  annual: {
    batchSize: Number.parseInt(process.env.BILLING_ANNUAL_BATCH_SIZE) || 5
  },
  waitForStatusPauseInMs: Number.parseInt(process.env.BILLING_WAIT_FOR_STATUS_PAUSE_IN_MS) || 1000
}
