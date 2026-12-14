/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/check`
 * @module CheckPresenter
 */

import { formatAbstractionPeriod, formatValueUnit } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/check`
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function checkPresenter(session) {
  const {
    abstractionPeriodStartDay,
    abstractionPeriodStartMonth,
    abstractionPeriodEndDay,
    abstractionPeriodEndMonth,
    conditionDisplayText,
    conditionId,
    label,
    licenceRef,
    reduceAtThreshold,
    stopOrReduce,
    threshold,
    unit
  } = session

  return {
    abstractionPeriod: formatAbstractionPeriod(
      abstractionPeriodStartDay,
      abstractionPeriodStartMonth,
      abstractionPeriodEndDay,
      abstractionPeriodEndMonth
    ),
    abstractionPeriodManuallyEntered: conditionId === 'no_condition',
    condition: conditionDisplayText,
    licenceRef,
    links: _links(session.id),
    pageTitle: 'Check the restriction details',
    pageTitleCaption: label,
    threshold: formatValueUnit(threshold, unit),
    type: _type(stopOrReduce, reduceAtThreshold)
  }
}

function _links(sessionId) {
  const base = `/system/licence-monitoring-stations/setup/${sessionId}`

  return {
    abstractionPeriod: `${base}/abstraction-period`,
    cancel: `${base}/cancel`,
    licenceCondition: `${base}/full-condition`,
    licenceNumber: `${base}/licence-number`,
    threshold: `${base}/threshold-and-unit`,
    type: `${base}/stop-or-reduce`
  }
}

function _type(stopOrReduce, reduceAtThreshold) {
  if (stopOrReduce === 'stop') {
    return 'Stop'
  }

  if (reduceAtThreshold === 'no') {
    return 'Reduce'
  }

  return 'Reduce with a maximum volume limit'
}
