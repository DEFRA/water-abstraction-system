// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { determineCurrentFinancialYear } from 'water-abstraction-engine/lib/general.lib.js'
import { engineTriggers } from 'water-abstraction-engine/lib/static-lookups.lib.js'

// Things we need to stub
import * as FetchLatestSentAnnualBillRunYearDal from '../../../../src/dal/bill-runs/setup/fetch-latest-sent-annual-bill-run-year.dal.js'
import * as FetchLivePresrocBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-live-presroc-bill-run-match.dal.js'
import * as FetchLiveSrocBillRunMatchDal from '../../../../src/dal/bill-runs/setup/fetch-live-sroc-bill-run-match.dal.js'

// Thing under test
import DetermineBlockingSupplementaryService from '../../../../src/services/bill-runs/setup/determine-blocking-supplementary.service.js'

describe('Bill Runs - Setup - Determine Blocking Supplementary Bill Run service', () => {
  const currentFinancialYear = determineCurrentFinancialYear()
  const regionId = '292fe1c3-c9d4-47dd-a01b-0ac916497af5'
  const toFinancialYearEnding = currentFinancialYear.endDate.getFullYear()

  let fetchLatestSentAnnualBillRunYearDalStub
  let fetchLivePresrocBillRunMatchDalStub
  let fetchLiveSrocBillRunMatchDalStub
  let preSrocMatch
  let srocMatch

  beforeEach(() => {
    srocMatch = {
      batchType: 'supplementary',
      billRunNumber: 1045,
      createdAt: new Date('2024-04-11'),
      id: 'aadb1af8-16d5-46c3-9b80-00a6201b8196',
      scheme: 'sroc',
      status: 'ready',
      summer: false,
      toFinancialYearEnding
    }

    preSrocMatch = {
      batchType: 'supplementary',
      billRunNumber: 1044,
      createdAt: new Date('2024-04-11'),
      id: '1933937f-2977-4892-b158-3f568f1c7c23',
      scheme: 'alcs',
      status: 'ready',
      summer: false,
      toFinancialYearEnding: 2022
    }

    fetchLatestSentAnnualBillRunYearDalStub = vi.spyOn(FetchLatestSentAnnualBillRunYearDal, 'default')
    fetchLivePresrocBillRunMatchDalStub = vi.spyOn(FetchLivePresrocBillRunMatchDal, 'default')
    fetchLiveSrocBillRunMatchDalStub = vi.spyOn(FetchLiveSrocBillRunMatchDal, 'default')
  })

  afterEach(async () => {
    vi.restoreAllMocks()
  })

  describe('when there is a matching SROC bill run', () => {
    beforeEach(() => {
      fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(toFinancialYearEnding)
      fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(srocMatch)
      fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(undefined)
    })

    it('returns the match and determines that only the "old" engine can be triggered', async () => {
      const result = await DetermineBlockingSupplementaryService(regionId)

      expect(result).toEqual({ matches: [srocMatch], toFinancialYearEnding: 2022, trigger: engineTriggers.old })
    })
  })

  describe('when there is a matching PRESROC bill run', () => {
    beforeEach(() => {
      fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(toFinancialYearEnding)
      fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(undefined)
      fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(preSrocMatch)
    })

    it('returns the match and determines that only the "current" engine can be triggered', async () => {
      const result = await DetermineBlockingSupplementaryService(regionId)

      expect(result).toEqual({ matches: [preSrocMatch], toFinancialYearEnding, trigger: engineTriggers.current })
    })
  })

  describe('when there is a matching SROC and PRESROC bill run', () => {
    beforeEach(() => {
      // NOTE: We change the batch types to highlight for supplementary we are checking live SROC annual and
      // supplementary bill runs and for PRESROC _any_ live bill run
      srocMatch.batchType = 'annual'
      preSrocMatch.batchType = 'two_part_tariff'

      fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(toFinancialYearEnding)
      fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(srocMatch)
      fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(preSrocMatch)
    })

    it('returns both matches and determines that "neither" engine can be triggered', async () => {
      const result = await DetermineBlockingSupplementaryService(regionId)

      expect(result).toEqual({
        matches: [srocMatch, preSrocMatch],
        toFinancialYearEnding,
        trigger: engineTriggers.neither
      })
    })
  })

  describe('when there are no matching bill runs', () => {
    beforeEach(() => {
      fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(toFinancialYearEnding)
      fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(undefined)
      fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(undefined)
    })

    it('returns no matches and determines that "both" engines can be triggered', async () => {
      const result = await DetermineBlockingSupplementaryService(regionId)

      expect(result).toEqual({ matches: [], toFinancialYearEnding, trigger: engineTriggers.both })
    })
  })

  describe('when annual bill run for the current financial year is outstanding', () => {
    describe('because the last one was for FY 2024 (SROC)', () => {
      beforeEach(() => {
        fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(2024)
        fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(undefined)
        fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(undefined)
      })

      it("determines the 'toFinancialEndYear' to be the outstanding bill run's but allows both to be triggered", async () => {
        const result = await DetermineBlockingSupplementaryService(regionId)

        expect(result).toEqual({ matches: [], toFinancialYearEnding: 2024, trigger: engineTriggers.both })
      })
    })
  })

  // NOTE: These would never happen in a 'real' environment
  describe('Non-production scenarios (do not exist in production)', () => {
    // In production all regions have 'sent' annual bill runs so a result would always be found to get a financial year
    // from
    describe('when there are no annual bill runs for the selected region', () => {
      beforeEach(() => {
        fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(0)
        fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(undefined)
        fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(undefined)
      })

      it("determines the 'toFinancialEndYear' to be 0 and that 'neither' engine can be triggered", async () => {
        const result = await DetermineBlockingSupplementaryService(regionId)

        expect(result).toEqual({ matches: [], toFinancialYearEnding: 0, trigger: engineTriggers.neither })
      })
    })

    // In production all regions have 'sent' annual bill runs for the SROC years. At worst it could be that this years
    // SROC annual has not been run, so last year's is the latest. But never only PRESROC.
    describe('when the last annual bill run for the selected region was for FY 2022 (PRESROC)', () => {
      beforeEach(() => {
        fetchLatestSentAnnualBillRunYearDalStub.mockResolvedValue(2022)
        fetchLiveSrocBillRunMatchDalStub.mockResolvedValue(undefined)
        fetchLivePresrocBillRunMatchDalStub.mockResolvedValue(undefined)
      })

      it("determines the 'toFinancialEndYear' to be the outstanding bill run's and only allows 'old' to be triggered", async () => {
        const result = await DetermineBlockingSupplementaryService(regionId)

        expect(result).toEqual({ matches: [], toFinancialYearEnding: 2022, trigger: engineTriggers.old })
      })
    })
  })
})
