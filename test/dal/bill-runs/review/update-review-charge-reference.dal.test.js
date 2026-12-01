// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import ReviewChargeReferenceHelper from 'water-abstraction-engine/test/helpers/review-charge-reference.helper.js'

// Thing under test
import UpdateReviewChargeReferenceDal from '../../../../src/dal/bill-runs/review/update-review-charge-reference.dal.js'

describe('Bill Runs - Review - Update Review Charge Reference dal', () => {
  let reviewChargeReference

  beforeEach(async () => {
    reviewChargeReference = await ReviewChargeReferenceHelper.add()
  })

  afterEach(async () => {
    await reviewChargeReference.$query().delete()
  })

  describe('when called', () => {
    it('saves the amended authorised volume', async () => {
      await UpdateReviewChargeReferenceDal({ amendedAuthorisedVolume: '9.092' }, reviewChargeReference.id)

      const result = await reviewChargeReference.$query()

      expect(result.amendedAuthorisedVolume).toEqual(9.092)
    })
  })
})
