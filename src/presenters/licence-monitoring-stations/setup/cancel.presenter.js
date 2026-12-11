/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 * @module CancelPresenter
 */

import { formatValueUnit } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function cancelPresenter(session) {
  const { label, licenceRef, reduceAtThreshold, stopOrReduce, threshold, unit } = session

  return {
    backLink: {
      href: `/system/licence-monitoring-stations/setup/${session.id}/check`,
      text: 'Back'
    },
    licenceRef,
    pageTitle: 'You are about to cancel this tag',
    pageTitleCaption: label,
    threshold: formatValueUnit(threshold, unit),
    type: _type(stopOrReduce, reduceAtThreshold)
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
