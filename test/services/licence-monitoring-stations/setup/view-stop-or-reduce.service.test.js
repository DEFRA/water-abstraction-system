// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewStopOrReduceService from '../../../../src/services/licence-monitoring-stations/setup/view-stop-or-reduce.service.js'

describe('Licence Monitoring Stations - Setup - View Stop Or Reduce service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {
      label: 'Monitoring Station Label',
      monitoringStationId: 'e1c44f9b-51c2-4aee-a518-5509d6f05869'
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('fetches the current setup session record', async () => {
      const result = await ViewStopOrReduceService(session.id)

      expect(result.sessionId).toEqual(session.id)
    })

    it('returns page data for the view', async () => {
      const result = await ViewStopOrReduceService(session.id)

      expect(result).toMatchObject({
        backLink: `/system/licence-monitoring-stations/setup/${session.id}/threshold-and-unit`,
        monitoringStationLabel: 'Monitoring Station Label',
        pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
        reduceAtThreshold: null,
        stopOrReduce: null
      })
    })
  })
})
