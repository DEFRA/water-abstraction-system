/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @module SubmitLicenceNumberService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import FetchLicenceDal from '../../../dal/licence-monitoring-stations/setup/fetch-licence.dal.js'
import LicenceNumberPresenter from '../../../presenters/licence-monitoring-stations/setup/licence-number.presenter.js'
import LicenceNumberValidator from '../../../validators/licence-monitoring-stations/setup/licence-number.validator.js'

/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function submitLicenceNumberService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const licence = await _fetchLicence(payload)

  const validationResult = _validate(payload, licence)

  if (!validationResult) {
    const licenceRefChanged = payload.licenceRef !== session.licenceRef

    _notification(session, licenceRefChanged, yar)

    await _save(session, payload, licence, licenceRefChanged)

    return {
      redirectUrl: checkUrl(session, `/system/licence-monitoring-stations/setup/${sessionId}/full-condition`)
    }
  }

  const pageData = _submittedSessionData(session, payload)

  return {
    error: validationResult,
    ...pageData
  }
}

async function _fetchLicence(payload) {
  const { licenceRef } = payload

  if (!licenceRef) {
    return null
  }

  return FetchLicenceDal(payload.licenceRef)
}

function _notification(session, licenceRefChanged, yar) {
  if (session.checkPageVisited && licenceRefChanged) {
    flashNotification(yar, 'Updated', 'Licence number updated')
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
  session.licenceRef = payload?.licenceRef ?? null

  return LicenceNumberPresenter(session)
}

function _validate(payload, licence) {
  const validationResult = LicenceNumberValidator(payload, licence)

  return formatValidationResult(validationResult)
}
