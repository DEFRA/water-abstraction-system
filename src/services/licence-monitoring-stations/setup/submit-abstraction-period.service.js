/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 *
 * @module SubmitAbstractionPeriodService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import AbstractionPeriodPresenter from '../../../presenters/licence-monitoring-stations/setup/abstraction-period.presenter.js'
import AbstractionPeriodValidator from '../../../validators/abstraction-period.validator.js'

/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function submitAbstractionPeriodService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    _notification(session, payload, yar)

    await _save(session, payload)

    // This is the last step in the journey so we will always move on to the check page
    return {
      redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/check`
    }
  }

  const pageData = _submittedSessionData(session, payload)

  return {
    error: validationResult,
    ...pageData
  }
}

function _abstractionPeriodChanged(session, payload) {
  const fields = [
    'abstractionPeriodEndDay',
    'abstractionPeriodEndMonth',
    'abstractionPeriodStartDay',
    'abstractionPeriodStartMonth'
  ]

  // The session can hold numbers (when the period came from a licence condition) whilst the payload holds strings
  return fields.some((field) => {
    return Number(session[field]) !== Number(payload[field])
  })
}

function _notification(session, payload, yar) {
  if (session.checkPageVisited && _abstractionPeriodChanged(session, payload)) {
    flashNotification(yar, 'Updated', 'Abstraction period updated')
  }
}

async function _save(session, payload) {
  session.abstractionPeriodEndDay = payload.abstractionPeriodEndDay
  session.abstractionPeriodEndMonth = payload.abstractionPeriodEndMonth
  session.abstractionPeriodStartDay = payload.abstractionPeriodStartDay
  session.abstractionPeriodStartMonth = payload.abstractionPeriodStartMonth

  return session.$update()
}

function _submittedSessionData(session, payload) {
  session.abstractionPeriodEndDay = payload.abstractionPeriodEndDay ?? null
  session.abstractionPeriodEndMonth = payload.abstractionPeriodEndMonth ?? null
  session.abstractionPeriodStartDay = payload.abstractionPeriodStartDay ?? null
  session.abstractionPeriodStartMonth = payload.abstractionPeriodStartMonth ?? null

  return AbstractionPeriodPresenter(session)
}

function _validate(payload) {
  const validationResult = AbstractionPeriodValidator(payload)

  return formatValidationResult(validationResult)
}
