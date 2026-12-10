/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 * @module AbstractionPeriodPresenter
 */

import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} The data formatted for the view template
 */
export default function abstractionPeriodPresenter(session) {
  const {
    abstractionPeriodStartDay,
    abstractionPeriodEndDay,
    abstractionPeriodStartMonth,
    abstractionPeriodEndMonth,
    label,
    licenceRef
  } = session

  return {
    abstractionPeriodEndDay,
    abstractionPeriodEndMonth,
    abstractionPeriodStartDay,
    abstractionPeriodStartMonth,
    backLink: _backLink(session),
    monitoringStationLabel: label,
    pageTitle: `Enter an abstraction period for licence ${licenceRef}`
  }
}

function _backLink(session) {
  return {
    href: checkUrl(session, `/system/licence-monitoring-stations/setup/${session.id}/full-condition`),
    text: 'Back'
  }
}
