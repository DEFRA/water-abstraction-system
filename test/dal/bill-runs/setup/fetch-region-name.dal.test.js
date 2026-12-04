// Test framework
import { describe, expect, it } from 'vitest'

// Test helpers
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'

// Thing under test
import FetchRegionNameDal from '../../../../src/dal/bill-runs/setup/fetch-region-name.dal.js'

describe('Bill Runs - Setup - Fetch Region Name dal', () => {
  const region = RegionHelper.select()

  describe('when a matching region exists', () => {
    it('returns its display name', async () => {
      const result = await FetchRegionNameDal(region.id)

      expect(result).toEqual({ displayName: region.displayName })
    })
  })
})
