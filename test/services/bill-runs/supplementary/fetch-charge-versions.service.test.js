// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchChargeVersionsDal from '../../../../src/dal/bill-runs/supplementary/fetch-charge-versions.dal.js'

// Thing under test
import FetchChargeVersionsService from '../../../../src/services/bill-runs/supplementary/fetch-charge-versions.service.js'

describe('Bill Runs - Supplementary - Fetch Charge Versions service', () => {
  const billingPeriod = {
    endDate: new Date('2024-03-31'),
    startDate: new Date('2023-04-01')
  }
  const regionId = generateUUID()

  let fetchChargeVersionsDalStub

  beforeEach(() => {
    fetchChargeVersionsDalStub = vi.spyOn(FetchChargeVersionsDal, 'default')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when there are no charge versions that should be considered for the next supplementary billing', () => {
    beforeEach(() => {
      fetchChargeVersionsDalStub.mockResolvedValue([])
    })

    it('returns no applicable licenceIds or charge versions', async () => {
      const result = await FetchChargeVersionsService(regionId, billingPeriod)

      expect(result.chargeVersions).toHaveLength(0)
      expect(result.licenceIdsForPeriod).toHaveLength(0)
    })
  })

  describe('when there are charge versions that should be considered for the next supplementary billing', () => {
    let licenceId

    beforeEach(() => {
      licenceId = generateUUID()
    })

    describe('but none of them have a "billingAccountId"', () => {
      beforeEach(() => {
        fetchChargeVersionsDalStub.mockResolvedValue([
          { billingAccountId: null, id: generateUUID(), licence: { id: licenceId } }
        ])
      })

      it('returns the licenceId but no applicable charge versions', async () => {
        const result = await FetchChargeVersionsService(regionId, billingPeriod)

        expect(result.chargeVersions).toHaveLength(0)
        expect(result.licenceIdsForPeriod).toEqual([licenceId])
      })
    })

    describe('and they have a "billingAccountId"', () => {
      let chargeVersions

      beforeEach(() => {
        const billingAccountId = generateUUID()

        // Two charge versions linked to the same licence, so we can check the licence IDs are de-duped
        chargeVersions = [
          { billingAccountId, id: generateUUID(), licence: { id: licenceId } },
          { billingAccountId, id: generateUUID(), licence: { id: licenceId } }
        ]

        fetchChargeVersionsDalStub.mockResolvedValue(chargeVersions)
      })

      it('returns the SROC charge versions that are applicable', async () => {
        const result = await FetchChargeVersionsService(regionId, billingPeriod)

        expect(fetchChargeVersionsDalStub).toHaveBeenCalledWith(regionId, billingPeriod)
        expect(result.chargeVersions).toEqual(chargeVersions)
      })

      it('returns a unique list of licenceIds from SROC charge versions that are applicable', async () => {
        const result = await FetchChargeVersionsService(regionId, billingPeriod)

        expect(result.licenceIdsForPeriod).toEqual([licenceId])
      })
    })
  })
})
