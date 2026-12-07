// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'

// Thing under test
import FetchTptAnnualBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-tpt-annual-bill-run-match.dal.js'

describe('Bill Runs - Setup - Fetch TPT Annual Bill Run Match dal', () => {
  let billRun
  let region

  beforeEach(() => {
    region = RegionHelper.select()
  })

  afterEach(async () => {
    await billRun.$query().delete()
  })

  describe('when there is a matching SROC era bill run', () => {
    beforeEach(async () => {
      billRun = await BillRunHelper.add({
        batchType: 'two_part_tariff',
        regionId: region.id,
        scheme: 'sroc',
        status: 'sent',
        summer: false,
        toFinancialYearEnding: 2024
      })
    })

    it('returns the bill run and its region', async () => {
      const result = await FetchTptAnnualBillRunMatchDal(region.id, false, 2024)

      expect(result).toEqual({
        batchType: 'two_part_tariff',
        billRunNumber: billRun.billRunNumber,
        createdAt: billRun.createdAt,
        id: billRun.id,
        region: {
          displayName: region.displayName,
          id: region.id
        },
        scheme: 'sroc',
        status: 'sent',
        summer: false,
        toFinancialYearEnding: 2024
      })
    })
  })

  describe('when there is a matching PRESROC era bill run', () => {
    beforeEach(async () => {
      billRun = await BillRunHelper.add({
        batchType: 'two_part_tariff',
        regionId: region.id,
        scheme: 'alcs',
        status: 'sent',
        summer: true,
        toFinancialYearEnding: 2021
      })
    })

    it('returns the bill run and its region', async () => {
      const result = await FetchTptAnnualBillRunMatchDal(region.id, true, 2021)

      expect(result).toEqual({
        batchType: 'two_part_tariff',
        billRunNumber: billRun.billRunNumber,
        createdAt: billRun.createdAt,
        id: billRun.id,
        region: {
          displayName: region.displayName,
          id: region.id
        },
        scheme: 'alcs',
        status: 'sent',
        summer: true,
        toFinancialYearEnding: 2021
      })
    })
  })
})
