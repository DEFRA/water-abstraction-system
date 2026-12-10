/**
 * Validates data submitted for the `/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit` page
 * @module ThresholdAndUnitValidator
 */

import Joi from 'water-abstraction-engine/wrappers/joi.wrapper.js'
import { thresholdUnits } from 'water-abstraction-engine/lib/static-lookups.lib.js'

const MAX_VALUE = 10000000

/**
 * Validates data submitted for the `/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit` page
 *
 * @param {object} payload - The payload from the request to be validated
 *
 * @returns {object} the result from calling Joi's schema.validate(). It will be an object with a `value:` property. If
 * any errors are found the `error:` property will also exist detailing what the issues were
 */
export default function thresholdAndUnitValidator(payload) {
  const VALID_VALUES = Object.values(thresholdUnits).map((unit) => {
    return unit.value
  })

  const thresholdErrorMessage = 'Enter a threshold'

  const schema = Joi.object({
    unit: Joi.string()
      .required()
      .valid(...VALID_VALUES)
      .messages({
        'any.only': 'Select which units to use',
        'any.required': 'Select which units to use'
      }),
    threshold: Joi.number()
      .required()
      .positive()
      .max(MAX_VALUE)
      .messages({
        'any.only': thresholdErrorMessage,
        'any.required': thresholdErrorMessage,
        'number.base': thresholdErrorMessage,
        'number.max': `Enter a threshold less than or equal to ${MAX_VALUE}`,
        'number.positive': 'Enter a threshold of 0 or greater',
        'number.unsafe': `Enter a threshold between 0 and ${MAX_VALUE}`
      })
  })

  // The key of the threshold field is dynamic based on the unit selected. We therefore identify the field and extract
  // it into a new object along with the unit, which we then pass to the validator
  const dataToValidate = {
    threshold: payload[`threshold-${payload.unit}`] ?? undefined,
    unit: payload.unit
  }

  return schema.validate(dataToValidate, { abortEarly: false })
}
