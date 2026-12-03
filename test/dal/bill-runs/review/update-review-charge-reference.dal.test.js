// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import ReviewChargeReferenceHelper from 'water-abstraction-engine/test/helpers/review-charge-reference.helper.js'

// Thing under test
import UpdateReviewChargeReferenceDal from '../../../../src/dal/bill-runs/review/update-review-charge-reference.dal.js'

describe('Bill Runs - Review - Update Review Charge Reference dal', () => {
  let reviewChargeReference
  let today

  beforeEach(async () => {
    reviewChargeReference = await ReviewChargeReferenceHelper.add()

    today = new Date('2026-11-17')

    vi.useFakeTimers({ now: today, toFake: ['Date'] })
  })

  afterEach(async () => {
    vi.useRealTimers()

    await reviewChargeReference.$query().delete()
  })

  describe('when called', () => {
    it('saves the amended authorised volume and updates the timestamp', async () => {
      await UpdateReviewChargeReferenceDal({ amendedAuthorisedVolume: '9.092' }, reviewChargeReference.id)

      const result = await reviewChargeReference.$query()

      expect(result.amendedAuthorisedVolume).toEqual(9.092)
      expect(result.updatedAt).toEqual(today)
    })
  })
})
