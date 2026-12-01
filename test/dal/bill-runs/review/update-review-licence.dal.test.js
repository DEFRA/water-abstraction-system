// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import ReviewLicenceHelper from 'water-abstraction-engine/test/helpers/review-licence.helper.js'

// Thing under test
import UpdateReviewLicenceDal from '../../../../src/dal/bill-runs/review/update-review-licence.dal.js'

describe('Bill Runs - Review - Update Review Licence dal', () => {
  let reviewLicence

  beforeEach(async () => {
    reviewLicence = await ReviewLicenceHelper.add({ status: 'review' })
  })

  afterEach(async () => {
    await reviewLicence.$query().delete()
  })

  describe('when called', () => {
    it('saves the data to the review licence', async () => {
      await UpdateReviewLicenceDal({ status: 'ready' }, reviewLicence.id)

      const result = await reviewLicence.$query()

      expect(result.status).toEqual('ready')
    })
  })
})
