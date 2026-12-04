// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { engineTriggers } from 'water-abstraction-engine/lib/static-lookups.lib.js'

// Things we need to stub
import * as FetchSentTptAnnualBillRunYearDal from '../../../../src/dal/bill-runs/setup/fetch-sent-tpt-annual-bill-run-year.dal.js'
import * as FetchUnsentTptBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-unsent-tpt-bill-run-match.dal.js'

// Thing under test
import DetermineBlockingTwoPartSupplementaryService from '../../../../src/services/bill-runs/setup/determine-blocking-two-part-supplementary.service.js'

describe('Bill Runs - Setup - Determine Blocking Two Part Supplementary Bill Run service', () => {
  const regionId = '292fe1c3-c9d4-47dd-a01b-0ac916497af5'

  let fetchSentTptAnnualBillRunYearDalStub
  let fetchUnsentTptBillRunMatchDalStub
  let match
  let year

  beforeEach(() => {
    year = 2024

    match = {
      batchType: 'two_part_tariff',
      billRunNumber: 1045,
      createdAt: new Date('2024-04-11'),
      id: 'aadb1af8-16d5-46c3-9b80-00a6201b8196',
      scheme: 'sroc',
      status: 'ready',
      summer: false,
      toFinancialYearEnding: year
    }

    fetchSentTptAnnualBillRunYearDalStub = vi.spyOn(FetchSentTptAnnualBillRunYearDal, 'default')
    fetchUnsentTptBillRunMatchDalStub = vi.spyOn(FetchUnsentTptBillRunMatchDal, 'default')
  })

  afterEach(async () => {
    vi.restoreAllMocks()
  })

  describe('when there is a live bill run', () => {
    beforeEach(() => {
      fetchSentTptAnnualBillRunYearDalStub.mockResolvedValue(year)
      fetchUnsentTptBillRunMatchDalStub.mockResolvedValue(match)
    })

    it('returns the match and determines that neither engine can be triggered', async () => {
      const result = await DetermineBlockingTwoPartSupplementaryService(regionId, year)

      expect(result).toEqual({ matches: [match], toFinancialYearEnding: year, trigger: engineTriggers.neither })
    })
  })

  describe('when there is no live bill run', () => {
    beforeEach(() => {
      fetchSentTptAnnualBillRunYearDalStub.mockResolvedValue(year)
      fetchUnsentTptBillRunMatchDalStub.mockResolvedValue(undefined)
    })

    it('returns no matches and determines that the "current" engine can be triggered', async () => {
      const result = await DetermineBlockingTwoPartSupplementaryService(regionId, year)

      expect(result).toEqual({ matches: [], toFinancialYearEnding: year, trigger: engineTriggers.current })
    })
  })

  describe('when the two-part tariff annual bill run for the region has not been run for the selected year (it is outstanding)', () => {
    beforeEach(() => {
      fetchSentTptAnnualBillRunYearDalStub.mockResolvedValue(0)
      fetchUnsentTptBillRunMatchDalStub.mockResolvedValue(undefined)
    })

    it("determines the 'toFinancialEndYear' to be 0 and that 'neither' engine can be triggered", async () => {
      const result = await DetermineBlockingTwoPartSupplementaryService(regionId, year)

      expect(result).toEqual({ matches: [], toFinancialYearEnding: 0, trigger: engineTriggers.neither })
    })
  })
})
