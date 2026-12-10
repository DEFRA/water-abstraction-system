/**
 * Validates data submitted for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @module FullConditionValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'

/**
 * Validates data submitted for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function fullConditionValidator(payload) {
  const conditionErrorMessage = 'Select a condition'

  const schema = Joi.object({
    condition: Joi.alternatives().try(Joi.string().valid('no_condition'), Joi.string().uuid()).required().messages({
      'any.only': conditionErrorMessage,
      'any.required': conditionErrorMessage,
      'string.empty': conditionErrorMessage
    })
  })

  return schema.validate(payload, { abortEarly: false })
}
