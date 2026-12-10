/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @module SubmitLicenceNumberService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

import FetchLicenceDal from '../../../dal/licence-monitoring-stations/setup/fetch-licence.dal.js'
import LicenceNumberPresenter from '../../../presenters/licence-monitoring-stations/setup/licence-number.presenter.js'
import LicenceNumberValidator from '../../../validators/licence-monitoring-stations/setup/licence-number.validator.js'

/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function submitLicenceNumberService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const licence = payload.licenceRef ? await FetchLicenceDal(payload.licenceRef) : null

  const validationResult = await _validate(payload, licence)

  if (!validationResult) {
    const licenceRefChanged = payload.licenceRef !== session.licenceRef

    await _save(session, payload, licence, licenceRefChanged)

    return {
      redirectUrl: checkUrl(session, `/system/licence-monitoring-stations/setup/${sessionId}/full-condition`)
    }
  }

  const formattedData = _submittedSessionData(session, payload)

  return {
    error: validationResult,
    ...formattedData
  }
}

async function _save(session, payload, licence, licenceRefChanged) {
  session.licenceId = licence.id
  session.licenceRef = payload.licenceRef

  // Changing the licence ref invalidates the current journey, so users need to complete it again
  if (licenceRefChanged) {
    session.checkPageVisited = false
  }

  await session.$update()
}

function _submittedSessionData(session, payload) {
  session.licenceRef = payload['licenceRef'] ?? null

  return LicenceNumberPresenter(session)
}

async function _validate(payload, licence) {
  const validationResult = LicenceNumberValidator(payload, licence)

  return formatValidationResult(validationResult)
}
