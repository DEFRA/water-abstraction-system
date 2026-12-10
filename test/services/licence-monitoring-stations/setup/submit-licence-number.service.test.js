// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import LicenceModel from 'water-abstraction-engine/models/licence.model.js'
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'
import { generateLicenceRef, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import * as FetchLicenceDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-licence.dal.js'

// Thing under test
import SubmitLicenceNumberService from '../../../../src/services/licence-monitoring-stations/setup/submit-licence-number.service.js'

describe('Licence Monitoring Stations - Setup - Licence Number Service', () => {
  let licence
  let payload
  let session
  let sessionData

  beforeEach(() => {
    payload = {}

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

    session = SessionModelStub(sessionData)

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)

    vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(licence)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    describe('and the licence exists', () => {
      beforeEach(async () => {
        payload = { licenceRef: licence.licenceRef }
      })

      describe("and the submitted licence isn't already stored in the session", () => {
        it('saves the submitted value', async () => {
          await SubmitLicenceNumberService(session.id, payload)

          expect(session.licenceRef).toEqual(payload.licenceRef)
          expect(session.$update).toHaveBeenCalled()
        })

        it('saves the licence id', async () => {
          await SubmitLicenceNumberService(session.id, payload)

          expect(session.licenceId).toEqual(licence.id)
        })

        describe('and the check page has not been visited', () => {
          it('returns a false value so the controller can redirect to the next page', async () => {
            const result = await SubmitLicenceNumberService(session.id, payload)

            expect(result).toEqual({
              checkPageVisited: false
            })
          })
        })

        describe('and the check page has been visited', () => {
          beforeEach(() => {
            sessionData = { ...sessionData, checkPageVisited: true }

            session = SessionModelStub(sessionData)

            vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
          })

          it('still returns a false value so the controller can redirect to the check page', async () => {
            const result = await SubmitLicenceNumberService(session.id, payload)

            expect(result).toEqual({
              checkPageVisited: false
            })
          })
        })
      })

      describe('and the submitted licence is already stored in the session', () => {
        describe('and the check page has been not been visited', () => {
          beforeEach(() => {
            sessionData = { ...sessionData, licenceRef: licence.licenceRef }

            session = SessionModelStub(sessionData)

            vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
          })

          it('returns a falsy value so the controller can redirect to the next page', async () => {
            const result = await SubmitLicenceNumberService(session.id, payload)

            expect(result).toEqual({
              checkPageVisited: undefined
            })
          })
        })

        describe('and the check page has been visited', () => {
          beforeEach(() => {
            sessionData = { ...sessionData, checkPageVisited: true, licenceRef: licence.licenceRef }

            session = SessionModelStub(sessionData)

            vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
          })

          it('leaves the checkPageVisited flag in the session as true', async () => {
            await SubmitLicenceNumberService(session.id, payload)

            expect(session.checkPageVisited).toBe(true)
          })

          it('returns a true value so the controller can redirect to the next page', async () => {
            const result = await SubmitLicenceNumberService(session.id, payload)

            expect(result).toEqual({
              checkPageVisited: true
            })
          })
        })
      })
    })
  })

  describe('and the licence does not exist', () => {
    beforeEach(() => {
      payload = { licenceRef: '1234567890' }

      vi.spyOn(FetchLicenceDal, 'default').mockResolvedValue(null)
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitLicenceNumberService(session.id, payload)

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

  describe('and no licence reference was submitted', () => {
    beforeEach(() => {
      payload = {}
    })

    it('returns page data for the view, with errors', async () => {
      const result = await SubmitLicenceNumberService(session.id, payload)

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
