// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import ReviewLicenceHelper from 'water-abstraction-engine/test/helpers/review-licence.helper.js'

// Thing under test
import UpdateReviewLicenceDal from '../../../../src/dal/bill-runs/review/update-review-licence.dal.js'

describe('Bill Runs - Review - Update Review Licence dal', () => {
  let reviewLicence
  let today

  beforeEach(async () => {
    reviewLicence = await ReviewLicenceHelper.add({ status: 'review' })

    today = new Date('2026-11-17')

    vi.useFakeTimers({ now: today, toFake: ['Date'] })
  })

  afterEach(async () => {
    vi.useRealTimers()

    await reviewLicence.$query().delete()
  })

  describe('when called', () => {
    it('saves the data to the review licence and updates the timestamp', async () => {
      await UpdateReviewLicenceDal({ status: 'ready' }, reviewLicence.id)

      const result = await reviewLicence.$query()

      expect(result.status).toEqual('ready')
      expect(result.updatedAt).toEqual(today)
    })
  })
})
