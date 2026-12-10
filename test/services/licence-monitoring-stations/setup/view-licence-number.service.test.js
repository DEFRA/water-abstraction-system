// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewLicenceNumberService from '../../../../src/services/licence-monitoring-stations/setup/view-licence-number.service.js'

describe('Licence Monitoring Stations - Setup - View Licence Number Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {
      checkPageVisited: false,
      label: 'MONITORING_STATION_LABEL',
      licenceRef: 'LICENCE_REF'
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewLicenceNumberService(session.id)

      expect(result).toEqual({
        backLink: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`,
        licenceRef: 'LICENCE_REF',
        monitoringStationLabel: 'MONITORING_STATION_LABEL',
        pageTitle: 'Enter the licence number this threshold applies to'
      })
    })
  })
})
