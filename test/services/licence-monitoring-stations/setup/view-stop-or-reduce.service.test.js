// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewStopOrReduceService from '../../../../src/services/licence-monitoring-stations/setup/view-stop-or-reduce.service.js'

describe('Licence Monitoring Stations - Setup - View Stop Or Reduce service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {
      id: generateUUID(),
      label: 'Monitoring Station Label',
      monitoringStationId: generateUUID()
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewStopOrReduceService(session.id)

      expect(result).toMatchObject({
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${sessionData.id}/threshold-and-unit`,
          text: 'Back'
        },
        pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
        pageTitleCaption: sessionData.label,
        reduceAtThreshold: null,
        stopOrReduce: null
      })
    })
  })
})
