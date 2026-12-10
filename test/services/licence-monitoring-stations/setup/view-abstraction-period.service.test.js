// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewAbstractionPeriodService from '../../../../src/services/licence-monitoring-stations/setup/view-abstraction-period.service.js'

describe('Licence Monitoring Stations - Setup - View Abstraction Period Service', () => {
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {
      abstractionPeriodEndDay: '3',
      abstractionPeriodEndMonth: '4',
      abstractionPeriodStartDay: '1',
      abstractionPeriodStartMonth: '2',
      label: 'FRENCHAY',
      licenceRef: '01/115'
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewAbstractionPeriodService(session.id)

      expect(result).toEqual({
        abstractionPeriodEndDay: '3',
        abstractionPeriodEndMonth: '4',
        abstractionPeriodStartDay: '1',
        abstractionPeriodStartMonth: '2',
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${session.id}/full-condition`,
          text: 'Back'
        },
        monitoringStationLabel: 'FRENCHAY',
        pageTitle: 'Enter an abstraction period for licence 01/115'
      })
    })
  })
})
