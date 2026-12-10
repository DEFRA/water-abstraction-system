/**
 * Format data for the `/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit` page
 * @module ThresholdAndUnitPresenter
 */

import { thresholdUnits } from 'water-abstraction-engine/lib/static-lookups.lib.js'

/**
 * Format data for the `/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit` page
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} page data needed by the view template
 */
export default function thresholdAndUnitPresenter(session) {
  const { id: sessionId, label, unit: sessionUnit, threshold } = session

  return {
    backLink: _backLink(session),
    displayUnits: _units(sessionUnit),
    monitoringStationLabel: label,
    pageTitle: 'What is the licence hands-off flow or level threshold?',
    sessionId,
    threshold: threshold ?? null
  }
}

function _backLink(session) {
  const { checkPageVisited, id, monitoringStationId } = session

  if (checkPageVisited) {
    return `/system/licence-monitoring-stations/setup/${id}/check`
  }

  return `/system/monitoring-stations/${monitoringStationId}`
}

function _units(sessionUnit) {
  return Object.entries(thresholdUnits).map(([_key, { label, value }]) => {
    return {
      checked: sessionUnit === value,
      hint: {
        text: label
      },
      text: value,
      value
    }
  })
}
