// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Things to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewCheckService from '../../../../src/services/licence-monitoring-stations/setup/view-check.service.js'

describe('Licence Monitoring Stations - Setup - View Check Service', () => {
  let session
  let sessionData
  let yarStub

  beforeEach(() => {
    sessionData = {
      abstractionPeriodEndDay: '3',
      abstractionPeriodEndMonth: '4',
      abstractionPeriodStartDay: '1',
      abstractionPeriodStartMonth: '2',
      conditionDisplayText: 'None',
      conditionId: 'no_condition',
      label: 'LABEL',
      licenceRef: 'LICENCE_REF',
      reduceAtThreshold: null,
      stopOrReduce: 'stop',
      threshold: 100,
      unit: 'Ml/d'
    }

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    yarStub = YarStub()
    yarStub.flash.mockReturnValue([{ text: 'Threshold updated', titleText: 'Updated' }])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns the expected output', async () => {
      const result = await ViewCheckService(session.id, yarStub)

      expect(result).toEqual({
        abstractionPeriod: '1 February to 3 April',
        abstractionPeriodManuallyEntered: true,
        condition: 'None',
        licenceRef: 'LICENCE_REF',
        links: {
          abstractionPeriod: `/system/licence-monitoring-stations/setup/${session.id}/abstraction-period`,
          cancel: `/system/licence-monitoring-stations/setup/${session.id}/cancel`,
          licenceCondition: `/system/licence-monitoring-stations/setup/${session.id}/full-condition`,
          licenceNumber: `/system/licence-monitoring-stations/setup/${session.id}/licence-number`,
          threshold: `/system/licence-monitoring-stations/setup/${session.id}/threshold-and-unit`,
          type: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`
        },
        notification: { text: 'Threshold updated', titleText: 'Updated' },
        pageTitle: 'Check the restriction details',
        pageTitleCaption: 'LABEL',
        threshold: '100Ml/d',
        type: 'Stop'
      })
    })

    it('sets the "checkPageVisited" flag to "true"', async () => {
      await ViewCheckService(session.id, yarStub)

      expect(session.checkPageVisited).toBe(true)
      expect(session.$update).toHaveBeenCalled()
    })
  })
})
