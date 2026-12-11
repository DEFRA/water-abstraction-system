// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitCancelService from '../../../../src/services/licence-monitoring-stations/setup/submit-cancel.service.js'

describe('Licence Monitoring Stations - Setup - Submit Cancel Service', () => {
  const monitoringStationId = 'f022a9d9-63b2-4a1c-b15e-171982832152'

  let session

  beforeEach(() => {
    session = SessionModelStub({ monitoringStationId })

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    vi.spyOn(DeleteSessionDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns the user to the monitoring station page', async () => {
      const result = await SubmitCancelService(session.id)

      expect(result).toEqual({
        redirectUrl: '/system/monitoring-stations/f022a9d9-63b2-4a1c-b15e-171982832152'
      })
    })

    it('clears the session', async () => {
      await SubmitCancelService(session.id)

      expect(DeleteSessionDal.default).toHaveBeenCalledWith(session.id)
    })
  })
})
