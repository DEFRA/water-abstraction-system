/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/check`
 *
 * @module ViewCheckService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import CheckPresenter from '../../../presenters/licence-monitoring-stations/setup/check.presenter.js'

/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/check`
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function viewCheckService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  await _markCheckPageVisited(session)

  const pageData = CheckPresenter(session)

  return {
    ...pageData
  }
}

async function _markCheckPageVisited(session) {
  session.checkPageVisited = true

  return session.$update()
}
