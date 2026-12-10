// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import ThresholdAndUnitValidator from '../../../../src/validators/licence-monitoring-stations/setup/threshold-and-unit.validator.js'

describe('Licence Monitoring Stations - Setup - Threshold and Unit validator', () => {
  let payload

  describe('when valid data is provided', () => {
    beforeEach(() => {
      payload = {
        'threshold-m3/d': '1000',
        unit: 'm3/d'
      }
    })

    it('confirms the data is valid', () => {
      const result = ThresholdAndUnitValidator(payload)

      expect(result.error).toBeUndefined()
    })
  })

  describe('when an invalid payload is provided', () => {
    describe('because it contains a "threshold" that is a negative number', () => {
      beforeEach(() => {
        payload = {
          'threshold-m3/d': '-1000',
          unit: 'm3/d'
        }
      })

      it('fails validation', () => {
        const result = ThresholdAndUnitValidator(payload)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Enter a threshold of 0 or greater')
      })
    })

    describe('because it contains a "threshold" that is too large', () => {
      beforeEach(() => {
        payload = {
          'threshold-m3/d': '11000000',
          unit: 'm3/d'
        }
      })

      it('fails validation', () => {
        const result = ThresholdAndUnitValidator(payload)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Enter a threshold less than or equal to 10000000')
      })
    })

    describe('because it contains a "threshold" that is an unsafe number', () => {
      const MAX_SAFE_NUMBER = 9007199254740991

      beforeEach(() => {
        payload = {
          'threshold-m3/d': MAX_SAFE_NUMBER + 1,
          unit: 'm3/d'
        }
      })

      it('fails validation', () => {
        const result = ThresholdAndUnitValidator(payload)

        expect(result.error).toBeDefined()
        expect(result.error.details[0].message).toEqual('Enter a threshold between 0 and 10000000')
      })
    })
  })

  describe('when no data is provided', () => {
    beforeEach(() => {
      payload = {}
    })

    it('fails validation', () => {
      const result = ThresholdAndUnitValidator(payload)

      expect(result.error).toBeDefined()
      expect(result.error.details[0].message).toEqual('Select which units to use')
      expect(result.error.details[1].message).toEqual('Enter a threshold')
    })
  })

  describe('when only the "unit" is provided', () => {
    beforeEach(() => {
      payload = { unit: 'm3/d' }
    })

    it('fails validation', () => {
      const result = ThresholdAndUnitValidator(payload)

      expect(result.error).toBeDefined()
      expect(result.error.details[0].message).toEqual('Enter a threshold')
    })
  })

  describe('when multiple threshold values are provided', () => {
    beforeEach(() => {
      payload = {
        'threshold-m3/d': '1000',
        'threshold-m3/s': '2000',
        unit: 'm3/d'
      }
    })

    it('extracts the correct threshold value', () => {
      const result = ThresholdAndUnitValidator(payload)

      expect(result.value.threshold).toEqual(1000)
    })
  })
})
