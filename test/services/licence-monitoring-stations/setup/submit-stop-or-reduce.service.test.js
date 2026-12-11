// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitStopOrReduceService from '../../../../src/services/licence-monitoring-stations/setup/submit-stop-or-reduce.service.js'

describe('Licence Monitoring Stations - Setup - Stop Or Reduce service', () => {
  let payload
  let session
  let sessionData

  beforeEach(() => {
    sessionData = {
      id: generateUUID(),
      label: 'MONITORING STATION X',
      monitoringStationId: generateUUID()
    }
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when validation is successful', () => {
    beforeEach(() => {
      payload = { stopOrReduce: 'stop' }
    })

    describe('and the check page has not been visited', () => {
      beforeEach(() => {
        session = SessionModelStub(sessionData)

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('saves the submitted option', async () => {
        await SubmitStopOrReduceService(session.id, payload)

        expect(session).toEqual({
          ...session,
          reduceAtThreshold: null,
          stopOrReduce: 'stop'
        })

        expect(session.$update).toHaveBeenCalled()
      })

      it('continues the journey', async () => {
        const result = await SubmitStopOrReduceService(session.id, payload)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/licence-number`
        })
      })
    })

    describe('and the check page has been visited', () => {
      beforeEach(() => {
        sessionData.checkPageVisited = true

        session = SessionModelStub(sessionData)

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('saves the submitted option', async () => {
        await SubmitStopOrReduceService(session.id, payload)

        expect(session).toEqual({
          ...session,
          reduceAtThreshold: null,
          stopOrReduce: 'stop'
        })

        expect(session.$update).toHaveBeenCalled()
      })

      it('returns to the /check page', async () => {
        const result = await SubmitStopOrReduceService(session.id, payload)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/check`
        })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}

      session = SessionModelStub(sessionData)

      vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitStopOrReduceService(session.id, payload)

      expect(result).toEqual({
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${sessionData.id}/threshold-and-unit`,
          text: 'Back'
        },
        error: {
          errorList: [
            {
              href: '#stopOrReduce',
              text: 'Select if the licence holder needs to stop or reduce'
            }
          ],
          stopOrReduce: { text: 'Select if the licence holder needs to stop or reduce' }
        },
        pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
        pageTitleCaption: session.label,
        reduceAtThreshold: null,
        stopOrReduce: null
      })
    })
  })
})
