/**
 * Validates data submitted for the `address/{sessionId}/manual` page
 *
 * @module ManualAddressValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'
import postcodeValidator from 'water-abstraction-engine/wrappers/postcode-validator.wrapper.js'

import { addressLineValidator } from './addressLine.validator.js'

/**
 * Validates data submitted for the `address/{sessionId}/manual` page
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function manualValidator(payload) {
  const schema = Joi.object({
    ...addressLineValidator(),
    postcode: Joi.string()
      .required()
      .custom((value, helper) => {
        if (!postcodeValidator(value, 'GB')) {
          return helper.error('string.custom')
        }
        return value
      })
      .messages({
        'any.required': 'Enter a UK postcode',
        'string.custom': 'Enter a valid UK postcode'
      })
  })

  return schema.validate(payload, { abortEarly: false })
}
