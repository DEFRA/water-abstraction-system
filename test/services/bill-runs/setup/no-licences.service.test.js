// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import * as FetchRegionNameDal from '../../../../src/dal/bill-runs/setup/fetch-region-name.dal.js'

// Thing under test
import NoLicencesService from '../../../../src/services/bill-runs/setup/no-licences.service.js'

describe('Bill Runs - Setup - No Licences service', () => {
  const region = RegionHelper.select()

  let session
  let sessionData

  describe('when called with a valid session id', () => {
    beforeEach(() => {
      sessionData = { region: region.id }

      session = SessionModelStub(sessionData)

      vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      vi.spyOn(FetchRegionNameDal, 'default').mockResolvedValue({ displayName: region.displayName })
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('returns page data for the view', async () => {
      const result = await NoLicencesService(session.id)

      expect(result).toEqual({
        activeNavBar: 'bill-runs',
        backlink: `/system/bill-runs/setup/${session.id}/region`,
        pageTitle: `There are no licences marked for two-part tariff supplementary billing in the ${region.displayName} region`,
        sessionId: session.id
      })
    })
  })
})
