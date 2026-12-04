// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import { determineCurrentFinancialYear } from 'water-abstraction-engine/lib/general.lib.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLatestSentAnnualBillRunYearDal from '../../../../src/dal/bill-runs/setup/fetch-latest-sent-annual-bill-run-year.dal.js'

describe('Bill Runs - Setup - Fetch Latest Sent Annual Bill Run Year dal', () => {
  const toFinancialYearEnding = determineCurrentFinancialYear().endDate.getFullYear()

  let regionId

  beforeEach(() => {
    // Bill runs do not have a foreign key to regions, so a unique region ID keeps these tests isolated from any other
    // bill runs in the test DB
    regionId = generateUUID()
  })

  describe('when there is a sent annual bill run for the region', () => {
    let billRun

    beforeEach(async () => {
      billRun = await BillRunHelper.add({ batchType: 'annual', regionId, status: 'sent', toFinancialYearEnding })
    })

    afterEach(async () => {
      await billRun.$query().delete()
    })

    it('returns its financial year ending', async () => {
      const result = await FetchLatestSentAnnualBillRunYearDal(regionId)

      expect(result).toEqual(toFinancialYearEnding)
    })
  })

  describe('when there are no sent annual bill runs for the region', () => {
    it('returns 0', async () => {
      const result = await FetchLatestSentAnnualBillRunYearDal(regionId)

      expect(result).toEqual(0)
    })
  })
})
