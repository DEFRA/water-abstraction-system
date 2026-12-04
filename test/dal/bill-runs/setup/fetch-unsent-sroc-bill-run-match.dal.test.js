// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'
import { determineCurrentFinancialYear } from 'water-abstraction-engine/lib/general.lib.js'

// Thing under test
import FetchUnsentSrocBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-unsent-sroc-bill-run-match.dal.js'

describe('Bill Runs - Setup - Fetch Unsent SROC Bill Run Match dal', () => {
  const toFinancialYearEnding = determineCurrentFinancialYear().endDate.getFullYear()

  let billRun
  let region

  beforeEach(async () => {
    region = RegionHelper.select()

    billRun = await BillRunHelper.add({
      batchType: 'supplementary',
      regionId: region.id,
      scheme: 'sroc',
      status: 'ready',
      toFinancialYearEnding
    })
  })

  afterEach(async () => {
    await billRun.$query().delete()
  })

  describe('when there is a matching bill run', () => {
    it('returns the bill run and its region', async () => {
      const result = await FetchUnsentSrocBillRunMatchDal(region.id, toFinancialYearEnding)

      expect(result).toEqual({
        batchType: 'supplementary',
        billRunNumber: billRun.billRunNumber,
        createdAt: billRun.createdAt,
        id: billRun.id,
        region: {
          displayName: region.displayName,
          id: region.id
        },
        scheme: 'sroc',
        status: 'ready',
        summer: billRun.summer,
        toFinancialYearEnding
      })
    })
  })
})
