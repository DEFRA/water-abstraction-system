/**
 * Config values used to connect to the Charging Module - An Environment Agency built wrapper API for its Rules service
 * @module ChargingModuleConfig
 */

// We import dotenv directly in each config file to support unit tests that depend on this subset of config.
// Importing dotenv in multiple places has no effect on the app when running for real.
import dotenv from 'water-abstraction-engine/wrappers/dotenv.wrapper.js'

dotenv.config()

export default {
  // Generating a bill run can require us to fire 1000's of requests at the charging module in a burst. Obviously, this
  // can put the API under pressure so requests can take longer to complete. To avoid a slow request causing the whole
  // bill run to error we give the CHA a little more wiggle-room to handle things
  timeout: Number.parseInt(process.env.CHA_REQUEST_TIMEOUT) || 20000,
  // These values are used as part of requesting a JSON web token from the Charging Modules's AWS Cognito service.
  // This token is then used to authenticate with the Charging Module itself.
  token: {
    password: process.env.CHARGING_MODULE_TOKEN_PASSWORD,
    url: process.env.CHARGING_MODULE_TOKEN_URL,
    username: process.env.CHARGING_MODULE_TOKEN_USERNAME
  },
  url: process.env.CHARGING_MODULE_URL
}
