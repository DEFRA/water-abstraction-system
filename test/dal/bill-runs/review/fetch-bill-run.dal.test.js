// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import ReviewLicenceHelper from 'water-abstraction-engine/test/helpers/review-licence.helper.js'

// Thing under test
import FetchBillRunDal from '../../../../src/dal/bill-runs/review/fetch-bill-run.dal.js'

describe('Bill Runs - Review - Fetch Bill Run dal', () => {
  let billRun
  let reviewLicence

  beforeEach(async () => {
    billRun = await BillRunHelper.add({ batchType: 'two_part_tariff', status: 'review' })
    reviewLicence = await ReviewLicenceHelper.add({ billRunId: billRun.id })
  })

  afterEach(async () => {
    await reviewLicence.$query().delete()
    await billRun.$query().delete()
  })

  describe('when a matching bill run exists', () => {
    it('returns the bill run and its review licences', async () => {
      const result = await FetchBillRunDal(billRun.id)

      expect(result).toEqual({
        batchType: 'two_part_tariff',
        id: billRun.id,
        reviewLicences: [{ id: reviewLicence.id }]
      })
    })
  })
})
