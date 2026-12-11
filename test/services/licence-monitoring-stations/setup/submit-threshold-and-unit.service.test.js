// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import SubmitThresholdAndUnitService from '../../../../src/services/licence-monitoring-stations/setup/submit-threshold-and-unit.service.js'

describe('Licence Monitoring Stations - Setup - Threshold and Unit service', () => {
  let payload
  let session
  let sessionData
  let yarStub

  beforeEach(() => {
    yarStub = YarStub()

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
      payload = { 'threshold-Ml/d': '1000', unit: 'Ml/d' }
    })

    describe('and the check page has not been visited', () => {
      beforeEach(() => {
        session = SessionModelStub(sessionData)

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('saves the submitted option', async () => {
        await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        expect(session).toEqual({
          ...session,
          threshold: 1000,
          unit: 'Ml/d'
        })

        expect(session.$update).toHaveBeenCalled()
      })

      it('continues the journey', async () => {
        const result = await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`
        })
      })

      it('does not set a notification', async () => {
        await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        expect(yarStub.flash).not.toHaveBeenCalled()
      })
    })

    describe('and the check page has been visited', () => {
      beforeEach(() => {
        sessionData.checkPageVisited = true

        session = SessionModelStub(sessionData)

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('saves the submitted option', async () => {
        await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        expect(session).toEqual({
          ...session,
          threshold: 1000,
          unit: 'Ml/d'
        })

        expect(session.$update).toHaveBeenCalled()
      })

      it('returns to the /check page', async () => {
        const result = await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/check`
        })
      })

      it('sets a notification', async () => {
        await SubmitThresholdAndUnitService(session.id, payload, yarStub)

        const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('notification')
        expect(bannerMessage).toEqual({ text: 'Threshold updated', titleText: 'Updated' })
      })

      describe('and the submitted value has not changed', () => {
        beforeEach(() => {
          session = SessionModelStub({ ...sessionData, threshold: 1000, unit: 'Ml/d' })

          vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
        })

        it('does not set a notification', async () => {
          await SubmitThresholdAndUnitService(session.id, payload, yarStub)

          expect(yarStub.flash).not.toHaveBeenCalled()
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
      const result = await SubmitThresholdAndUnitService(session.id, payload, yarStub)

      expect(result).toEqual({
        backLink: { href: `/system/monitoring-stations/${sessionData.monitoringStationId}`, text: 'Back' },
        displayUnits: [
          { checked: false, hint: { text: 'megalitres per day' }, text: 'Ml/d', value: 'Ml/d' },
          { checked: false, hint: { text: 'cubic metres per second' }, text: 'm3/s', value: 'm3/s' },
          { checked: false, hint: { text: 'cubic metres per day' }, text: 'm3/d', value: 'm3/d' },
          { checked: false, hint: { text: 'litres per second' }, text: 'l/s', value: 'l/s' },
          { checked: false, hint: { text: 'metres above ordnance datum' }, text: 'mAOD', value: 'mAOD' },
          { checked: false, hint: { text: 'metres below ordnance datum' }, text: 'mBOD', value: 'mBOD' },
          { checked: false, hint: { text: 'metres above sea datum' }, text: 'mASD', value: 'mASD' },
          { checked: false, hint: { text: 'metres' }, text: 'm', value: 'm' },
          { checked: false, hint: { text: 'south level datum' }, text: 'SLD', value: 'SLD' },
          { checked: false, hint: { text: 'cubic foot per second' }, text: 'ft3/s', value: 'ft3/s' },
          { checked: false, hint: { text: 'gallons per day' }, text: 'gpd', value: 'gpd' },
          { checked: false, hint: { text: 'million gallons per day' }, text: 'Mgpd', value: 'Mgpd' }
        ],
        error: {
          errorList: [
            {
              href: '#unit',
              text: 'Select which units to use'
            }
          ],
          unit: {
            text: 'Select which units to use'
          }
        },
        pageTitle: 'What is the licence hands-off flow or level threshold?',
        pageTitleCaption: session.label,
        threshold: null
      })
    })
  })
})
