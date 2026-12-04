// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'

// Thing under test
import FetchUnsentPresrocBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-unsent-presroc-bill-run-match.dal.js'

describe('Bill Runs - Setup - Fetch Unsent PRESROC Bill Run Match dal', () => {
  let billRun
  let region

  beforeEach(async () => {
    region = RegionHelper.select()

    billRun = await BillRunHelper.add({
      batchType: 'supplementary',
      regionId: region.id,
      scheme: 'alcs',
      status: 'ready',
      toFinancialYearEnding: 2022
    })
  })

  afterEach(async () => {
    await billRun.$query().delete()
  })

  describe('when there is a matching bill run', () => {
    it('returns the bill run and its region', async () => {
      const result = await FetchUnsentPresrocBillRunMatchDal(region.id, 2022)

      expect(result).toEqual({
        batchType: 'supplementary',
        billRunNumber: billRun.billRunNumber,
        createdAt: billRun.createdAt,
        id: billRun.id,
        region: {
          displayName: region.displayName,
          id: region.id
        },
        scheme: 'alcs',
        status: 'ready',
        summer: billRun.summer,
        toFinancialYearEnding: 2022
      })
    })
  })
})
