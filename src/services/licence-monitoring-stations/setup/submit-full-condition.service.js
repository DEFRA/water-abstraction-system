/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @module SubmitFullConditionService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'
import { formatValidationResult } from 'water-abstraction-engine/presenters/base.presenter.js'
import { flashNotification } from 'water-abstraction-engine/lib/general.lib.js'

import FetchFullConditionDal from '../../../dal/licence-monitoring-stations/setup/fetch-full-condition.dal.js'
import FullConditionValidator from '../../../validators/licence-monitoring-stations/setup/full-condition.validator.js'
import ViewFullConditionService from './view-full-condition.service.js'

/**
 * Orchestrates validating the data for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function submitFullConditionService(sessionId, payload, yar) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    _notification(session, payload, yar)

    // On the check page we want to display the exact text of the chosen condition (including the condition number) plus
    // its abstraction period. To do this we need to re-fetch the condition. We can then save the info in the session.
    // We do this once here to avoid hitting the db every time we render the check page.
    const { condition, conditionIndex } = await _fetchCondition(session.licenceId, payload.condition)

    const conditionDisplayText = _determineConditionDisplayText(condition, conditionIndex)
    const abstractionPeriod = _determineAbstractionPeriod(condition)

    await _save(session, abstractionPeriod, conditionDisplayText, payload)

    return {
      redirectUrl: _redirectUrl(sessionId, payload)
    }
  }

  const pageData = await ViewFullConditionService(sessionId)

  return {
    error: validationResult,
    ...pageData
  }
}

function _determineAbstractionPeriod(condition) {
  if (!condition) {
    return null
  }

  const { abstractionPeriodStartDay, abstractionPeriodStartMonth, abstractionPeriodEndDay, abstractionPeriodEndMonth } =
    condition

  return { abstractionPeriodEndDay, abstractionPeriodEndMonth, abstractionPeriodStartDay, abstractionPeriodStartMonth }
}

function _determineConditionDisplayText(condition, conditionIndex) {
  if (!condition) {
    return 'None'
  }

  // Construct the display text in the format we want, eg:
  // 'Flow cessation condition 2: DESCRIPTION (Additional information 1: INFO_1) (Additional information 2: INFO_2)'
  // or if no description is provided: 'Flow cessation condition 2 (Additional information 1: INFO_1)' etc.
  return [
    condition.displayTitle,
    ` ${conditionIndex + 1}`,
    condition.notes ? `: ${condition.notes}` : ' ',
    ` (Additional information 1: ${condition.param1 || 'None'})`,
    ` (Additional information 2: ${condition.param2 || 'None'})`
  ].join('')
}

async function _fetchCondition(licenceId, conditionId) {
  if (conditionId === 'no_condition') {
    return { condition: null, conditionIndex: null }
  }

  const conditions = await FetchFullConditionDal(licenceId)

  const conditionIndex = conditions.findIndex((condition) => {
    return condition.id === conditionId
  })

  return { condition: conditions[conditionIndex], conditionIndex }
}

function _notification(session, payload, yar) {
  if (session.checkPageVisited && session.conditionId !== payload.condition) {
    flashNotification(yar, 'Updated', 'Licence condition updated')
  }
}

function _redirectUrl(sessionId, payload) {
  // If the user selected the non-condition option they must always enter an abstraction period, even if they came from
  // the check page. Selecting a condition means the abstraction period comes from it, so the journey is complete.
  if (payload.condition === 'no_condition') {
    return `/system/licence-monitoring-stations/setup/${sessionId}/abstraction-period`
  }

  return `/system/licence-monitoring-stations/setup/${sessionId}/check`
}

async function _save(session, abstractionPeriod, conditionDisplayText, payload) {
  if (abstractionPeriod) {
    session.abstractionPeriodStartDay = abstractionPeriod.abstractionPeriodStartDay
    session.abstractionPeriodStartMonth = abstractionPeriod.abstractionPeriodStartMonth
    session.abstractionPeriodEndDay = abstractionPeriod.abstractionPeriodEndDay
    session.abstractionPeriodEndMonth = abstractionPeriod.abstractionPeriodEndMonth
  }

  session.conditionId = payload.condition
  session.conditionDisplayText = conditionDisplayText

  return session.$update()
}

function _validate(payload) {
  const validationResult = FullConditionValidator(payload)

  return formatValidationResult(validationResult)
}
