/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce` page
 * @module SubmitStopOrReduceService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import StopOrReducePresenter from '../../../presenters/licence-monitoring-stations/setup/stop-or-reduce.presenter.js'
import StopOrReduceValidator from '../../../validators/licence-monitoring-stations/setup/stop-or-reduce.validator.js'

/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce` page
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function submitStopOrReduceService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    _notification(session, payload, yar)

    await _save(session, payload)

    return {
      redirectUrl: checkUrl(session, `/system/licence-monitoring-stations/setup/${sessionId}/licence-number`)
    }
  }

  const formattedData = _submittedSessionData(session, payload)

  return {
    error: validationResult,
    ...formattedData
  }
}

function _notification(session, payload, yar) {
  const changed =
    session.stopOrReduce !== payload.stopOrReduce ||
    (session.reduceAtThreshold ?? null) !== (payload.reduceAtThreshold ?? null)

  if (session.checkPageVisited && changed) {
    flashNotification(yar, 'Updated', 'Type updated')
  }
}

async function _save(session, payload) {
  session.stopOrReduce = payload.stopOrReduce
  session.reduceAtThreshold = payload.reduceAtThreshold ?? null

  return session.$update()
}

function _submittedSessionData(session, payload) {
  session.stopOrReduce = payload.stopOrReduce ?? null
  session.reduceAtThreshold = payload.reduceAtThreshold ?? null

  return StopOrReducePresenter(session)
}

function _validate(payload) {
  const validationResult = StopOrReduceValidator(payload)

  return formatValidationResult(validationResult)
}
