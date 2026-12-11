/**
 * Formats data for the `/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce` page
 * @module StopOrReducePresenter
 */

import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

/**
 * Formats data for the `/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce` page
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 *
 * @returns {object} page data needed by the view template
 */
export default function stopOrReducePresenter(session) {
  const { label, stopOrReduce, reduceAtThreshold } = session

  return {
    backLink: {
      href: checkUrl(session, `/system/licence-monitoring-stations/setup/${session.id}/threshold-and-unit`),
      text: 'Back'
    },
    pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
    pageTitleCaption: label,
    reduceAtThreshold: reduceAtThreshold ?? null,
    stopOrReduce: stopOrReduce ?? null
  }
}
