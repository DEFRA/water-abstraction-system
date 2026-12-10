// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceVersionPurposeConditionHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition.helper.js'
import LicenceVersionPurposeHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose.helper.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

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
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('saves the submitted value', async () => {
      await SubmitFullConditionService(session.id, payload)

      expect(session.conditionId).toEqual(payload.condition)
      expect(session.$update).toHaveBeenCalled()
    })

    it('saves the abstraction period', async () => {
      await SubmitFullConditionService(session.id, payload)

      expect(session.abstractionPeriodEndDay).toEqual(31)
      expect(session.abstractionPeriodEndMonth).toEqual(3)
      expect(session.abstractionPeriodStartDay).toEqual(1)
      expect(session.abstractionPeriodStartMonth).toEqual(1)
    })

    it('saves the condition display text', async () => {
      await SubmitFullConditionService(session.id, payload)

      expect(session.conditionDisplayText).toEqual(
        'LICENCE_VERSION_CONDITION_TYPE_DISPLAY_TITLE 1: NOTES (Additional information 1: PARAM_1) (Additional information 2: PARAM_2)'
      )
    })

    describe('and no_condition was passed in the payload', () => {
      beforeEach(() => {
        payload = { condition: 'no_condition' }
      })

      it('returns true for abstractionPeriod', async () => {
        const result = await SubmitFullConditionService(session.id, payload)

        expect(result).toEqual({ abstractionPeriod: true })
      })
    })

    describe('and a UUID was passed in the payload', () => {
      it('returns false for abstractionPeriod', async () => {
        const result = await SubmitFullConditionService(session.id, payload)

        expect(result).toEqual({ abstractionPeriod: false })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitFullConditionService(session.id, payload)

      expect(result).toEqual({
        error: { text: 'Select a condition' },
        ...pageData
      })
    })
  })
})
