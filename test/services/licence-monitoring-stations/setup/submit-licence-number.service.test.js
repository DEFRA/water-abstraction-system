// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateLicenceRef, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as FetchLicenceDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-licence.dal.js'

// Thing under test
import SubmitLicenceNumberService from '../../../../src/services/licence-monitoring-stations/setup/submit-licence-number.service.js'

describe('Licence Monitoring Stations - Setup - Submit Licence Number Service', () => {
  let licence
  let payload
  let session
  let sessionData
  let yarStub

  beforeEach(() => {
    yarStub = YarStub()

    licence = LicenceModel.fromJson({
      expiredDate: null,
      id: generateUUID(),
      lapsedDate: null,
      licenceRef: generateLicenceRef(),
      revokedDate: null
    })

    sessionData = {
      id: generateUUID(),
      label: 'MONITORING STATION X'
    }
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when validation is successful', () => {
    beforeEach(() => {
      vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(licence)
    })

    describe('and the check page has not been visited', () => {
      beforeEach(() => {
        payload = { licenceRef: licence.licenceRef }

        session = SessionModelStub(sessionData)

        vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
      })

      it('saves the submitted value', async () => {
        await SubmitLicenceNumberService(session.id, payload, yarStub)

        expect(session).toEqual({
          ...session,
          licenceRef: payload.licenceRef
        })
        expect(session.$update).toHaveBeenCalled()
      })

      it('continues the journey', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload, yarStub)

        expect(result).toEqual({
          redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/full-condition`
        })
      })

      it('does not set a notification', async () => {
        await SubmitLicenceNumberService(session.id, payload, yarStub)

        expect(yarStub.flash).not.toHaveBeenCalled()
      })
    })

    describe('and the check page has been visited', () => {
      beforeEach(() => {
        sessionData.checkPageVisited = true
      })

      describe('and the submitted value has changed', () => {
        beforeEach(() => {
          sessionData.licenceRef = generateLicenceRef()

          session = SessionModelStub(sessionData)

          vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
        })

        it('saves the submitted value', async () => {
          await SubmitLicenceNumberService(session.id, payload, yarStub)

          expect(session).toEqual({
            ...session,
            licenceRef: payload.licenceRef
          })
          expect(session.$update).toHaveBeenCalled()
        })

        it('continues the journey instead of returning to the /check page', async () => {
          const result = await SubmitLicenceNumberService(session.id, payload, yarStub)

          expect(result).toEqual({
            redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/full-condition`
          })
        })

        it('sets a notification', async () => {
          await SubmitLicenceNumberService(session.id, payload, yarStub)

          const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

          expect(flashType).toEqual('notification')
          expect(bannerMessage).toEqual({ text: 'Licence number updated', titleText: 'Updated' })
        })
      })

      describe('and the submitted value has not changed', () => {
        beforeEach(() => {
          payload = { licenceRef: licence.licenceRef }

          session = SessionModelStub({ ...sessionData, licenceRef: licence.licenceRef })

          vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
        })

        it('returns to the /check page', async () => {
          const result = await SubmitLicenceNumberService(session.id, payload, yarStub)

          expect(result).toEqual({
            redirectUrl: `/system/licence-monitoring-stations/setup/${session.id}/check`
          })
        })

        it('does not set a notification', async () => {
          await SubmitLicenceNumberService(session.id, payload, yarStub)

          expect(yarStub.flash).not.toHaveBeenCalled()
        })
      })
    })
  })

  describe('when validation fails', () => {
    beforeEach(() => {
      session = SessionModelStub(sessionData)

      vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
    })

    describe('because the licence does not exist', () => {
      beforeEach(() => {
        payload = { licenceRef: '1234567890' }

        vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(null)
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload, yarStub)

        expect(result).toEqual({
          backLink: {
            href: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`,
            text: 'Back'
          },
          error: {
            errorList: [
              {
                href: '#licenceRef',
                text: 'Licence could not be found'
              }
            ],
            licenceRef: {
              text: 'Licence could not be found'
            }
          },
          licenceRef: payload.licenceRef,
          pageTitle: 'Enter the licence number this threshold applies to',
          pageTitleCaption: session.label
        })
      })
    })

    describe('because no licence reference was submitted', () => {
      beforeEach(() => {
        payload = {}
      })

      it('returns page data for the view, with errors', async () => {
        const result = await SubmitLicenceNumberService(session.id, payload, yarStub)

        expect(result).toEqual({
          backLink: {
            href: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`,
            text: 'Back'
          },
          error: {
            errorList: [
              {
                href: '#licenceRef',
                text: 'Enter a licence number'
              }
            ],
            licenceRef: {
              text: 'Enter a licence number'
            }
          },
          licenceRef: null,
          pageTitle: 'Enter the licence number this threshold applies to',
          pageTitleCaption: session.label
        })
      })
    })
  })
})
