/**
 * Orchestrates cancelling the journey for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 *
 * @module SubmitCancelService
 */

import DeleteSessionDal from 'water-abstraction-engine/dal/delete-session.dal.js'
import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

/**
 * Orchestrates cancelling the journey for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 *
 * Deletes the session and returns the user to the monitoring station page they started the journey from.
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The URL to redirect the user to
 */
export default async function submitCancelService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  await DeleteSessionDal(sessionId)

  return {
    redirectUrl: `/system/monitoring-stations/${session.monitoringStationId}`
  }
}
