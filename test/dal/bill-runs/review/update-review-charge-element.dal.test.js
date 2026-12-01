// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import ReviewChargeElementHelper from 'water-abstraction-engine/test/helpers/review-charge-element.helper.js'

// Thing under test
import UpdateReviewChargeElementDal from '../../../../src/dal/bill-runs/review/update-review-charge-element.dal.js'

describe('Bill Runs - Review - Update Review Charge Element dal', () => {
  let reviewChargeElement

  beforeEach(async () => {
    reviewChargeElement = await ReviewChargeElementHelper.add()
  })

  afterEach(async () => {
    await reviewChargeElement.$query().delete()
  })

  describe('when called', () => {
    it('saves the amended allocated volume', async () => {
      await UpdateReviewChargeElementDal({ amendedAllocated: 25 }, reviewChargeElement.id)

      const result = await reviewChargeElement.$query()

      expect(result.amendedAllocated).toEqual(25)
    })
  })
})
