// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchSentTptAnnualBillRunYearDal from '../../../../src/dal/bill-runs/setup/fetch-sent-tpt-annual-bill-run-year.dal.js'

describe('Bill Runs - Setup - Fetch Sent TPT Annual Bill Run Year dal', () => {
  const year = 2024

  let regionId

  beforeEach(() => {
    // Bill runs do not have a foreign key to regions, so a unique region ID keeps these tests isolated from any other
    // bill runs in the test DB
    regionId = generateUUID()
  })

  describe('when there is a sent two-part tariff annual bill run for the region and year', () => {
    let billRun

    beforeEach(async () => {
      billRun = await BillRunHelper.add({
        batchType: 'two_part_tariff',
        regionId,
        status: 'sent',
        toFinancialYearEnding: year
      })
    })

    afterEach(async () => {
      await billRun.$query().delete()
    })

    it('returns the year', async () => {
      const result = await FetchSentTptAnnualBillRunYearDal(regionId, year)

      expect(result).toEqual(year)
    })
  })

  describe('when there is no sent two-part tariff annual bill run for the region and year', () => {
    it('returns 0', async () => {
      const result = await FetchSentTptAnnualBillRunYearDal(regionId, year)

      expect(result).toEqual(0)
    })
  })
})
