// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceVersionPurposeConditionHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition.helper.js'
import LicenceVersionPurposeHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose.helper.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'

// Things to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as FetchFullConditionDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-full-condition.dal.js'
import * as ViewFullConditionService from '../../../../src/services/licence-monitoring-stations/setup/view-full-condition.service.js'

// Thing under test
import SubmitFullConditionService from '../../../../src/services/licence-monitoring-stations/setup/submit-full-condition.service.js'

describe('Licence Monitoring Stations - Setup - Submit Full Condition Service', () => {
  let payload
  let session
  let sessionData
  let yarStub

  const pageData = {
    pageData: 'PAGE_DATA'
  }

  beforeEach(async () => {
    sessionData = {}

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    const licenceVersionPurpose = await LicenceVersionPurposeHelper.add()
    const licenceVersionPurposeCondition = await LicenceVersionPurposeConditionHelper.add({
      licenceVersionPurposeId: licenceVersionPurpose.id,
      notes: 'NOTES',
      param1: 'PARAM_1',
      param2: 'PARAM_2'
    })

    payload = {
      condition: licenceVersionPurposeCondition.id
    }

    vi.spyOn(FetchFullConditionDal, 'default').mockResolvedValue([
      {
        ...licenceVersionPurposeCondition,
        abstractionPeriodEndDay: licenceVersionPurpose.abstractionPeriodEndDay,
        abstractionPeriodEndMonth: licenceVersionPurpose.abstractionPeriodEndMonth,
        abstractionPeriodStartDay: licenceVersionPurpose.abstractionPeriodStartDay,
        abstractionPeriodStartMonth: licenceVersionPurpose.abstractionPeriodStartMonth,
        displayTitle: 'LICENCE_VERSION_CONDITION_TYPE_DISPLAY_TITLE'
      }
    ])
    vi.spyOn(ViewFullConditionService, 'default').mockResolvedValue(pageData)

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitFullConditionService(session.id, payload, yarStub)

      expect(session.conditionId).toEqual(payload.condition)
      expect(session.$update).toHaveBeenCalled()
    })

    it('saves the abstraction period', async () => {
      await SubmitFullConditionService(session.id, payload, yarStub)

      expect(session.abstractionPeriodEndDay).toEqual(31)
      expect(session.abstractionPeriodEndMonth).toEqual(3)
      expect(session.abstractionPeriodStartDay).toEqual(1)
      expect(session.abstractionPeriodStartMonth).toEqual(1)
    })

    it('saves the condition display text', async () => {
      await SubmitFullConditionService(session.id, payload, yarStub)

      expect(session.conditionDisplayText).toEqual(
        'LICENCE_VERSION_CONDITION_TYPE_DISPLAY_TITLE 1: NOTES (Additional information 1: PARAM_1) (Additional information 2: PARAM_2)'
      )
    })

    describe('and no_condition was passed in the payload', () => {
      beforeEach(() => {
        payload = { condition: 'no_condition' }
      })

      it('continues the journey to the abstraction period page', async () => {
        const result = await SubmitFullConditionService(session.id, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/abstraction-period`
        })
      })
    })

    describe('and a UUID was passed in the payload', () => {
      it('returns the check page as the next page in the journey', async () => {
        const result = await SubmitFullConditionService(session.id, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/check`
        })
      })
    })

    describe('when the check page has', () => {
      describe('been visited', () => {
        beforeEach(() => {
          session = SessionModelStub({
            ...sessionData,
            checkPageVisited: true,
            conditionId: payload.condition
          })

          vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
        })

        describe('and the "session" and "payload" value', () => {
          describe('match', () => {
            it('does not set a notification', async () => {
              await SubmitFullConditionService(session.id, payload, yarStub)

              expect(yarStub.flash).not.toHaveBeenCalled()
            })
          })

          describe('do not match', () => {
            beforeEach(() => {
              payload = { condition: 'no_condition' }
            })

            it('sets a notification', async () => {
              await SubmitFullConditionService(session.id, payload, yarStub)

              const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

              expect(flashType).toEqual('notification')
              expect(bannerMessage).toEqual({ text: 'Licence condition updated', titleText: 'Updated' })
            })
          })
        })
      })

      describe('not been visited', () => {
        it('does not set a notification', async () => {
          await SubmitFullConditionService(session.id, payload, yarStub)

          expect(yarStub.flash).not.toHaveBeenCalled()
        })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitFullConditionService(session.id, payload, yarStub)

      expect(result).toEqual({
        error: {
          condition: { text: 'Select a condition' },
          errorList: [{ href: '#condition', text: 'Select a condition' }]
        },
        ...pageData
      })
    })
  })
})
