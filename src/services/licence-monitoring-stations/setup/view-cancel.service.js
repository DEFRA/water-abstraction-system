/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 *
 * @module ViewCancelService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CancelPresenter from '../../../presenters/licence-monitoring-stations/setup/cancel.presenter.js'

/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/cancel`
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewCancelService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = CancelPresenter(session)

  return {
    ...pageData
  }
}
