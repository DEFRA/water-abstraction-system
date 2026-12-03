// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'
import { determineCurrentFinancialYear } from 'water-abstraction-engine/lib/general.lib.js'

// Thing under test
import FetchBillRunMatchesDal from '../../../../src/dal/bill-runs/setup/fetch-bill-run-matches.dal.js'

describe('Bill Runs - Setup - Fetch Bill Run Matches dal', () => {
  const toFinancialYearEnding = determineCurrentFinancialYear().endDate.getFullYear()

  let billRun
  let region

  beforeEach(async () => {
    region = RegionHelper.select()

    billRun = await BillRunHelper.add({
      batchType: 'annual',
      regionId: region.id,
      status: 'sent',
      toFinancialYearEnding
    })
  })

  afterEach(async () => {
    await billRun.$query().delete()
  })

  describe('when there is a matching bill run', () => {
    it('returns the bill run and its region', async () => {
      const result = await FetchBillRunMatchesDal(region.id, toFinancialYearEnding)

      expect(result).toEqual({
        batchType: 'annual',
        billRunNumber: billRun.billRunNumber,
        createdAt: billRun.createdAt,
        id: billRun.id,
        region: {
          displayName: region.displayName,
          id: region.id
        },
        scheme: 'sroc',
        status: 'sent',
        summer: billRun.summer,
        toFinancialYearEnding
      })
    })
  })
})
