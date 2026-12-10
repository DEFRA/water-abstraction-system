/**
 * Formats data for the `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 * @module LicenceNumberPresenter
 */

import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

/**
 * Formats data for the `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} - The data formatted for the view template
 */
export default function licenceNumberPresenter(session) {
  const { label, licenceRef } = session

  return {
    backLink: {
      href: checkUrl(session, `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`),
      text: 'Back'
    },
    licenceRef,
    pageTitle: 'Enter the licence number this threshold applies to',
    pageTitleCaption: label
  }
}
