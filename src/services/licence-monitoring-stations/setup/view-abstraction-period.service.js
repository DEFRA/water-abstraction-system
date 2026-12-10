/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 *
 * @module ViewAbstractionPeriodService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import AbstractionPeriodPresenter from '../../../presenters/licence-monitoring-stations/setup/abstraction-period.presenter.js'

/**
 * Orchestrates fetching and presenting the data for `/licence-monitoring-stations/setup/{sessionId}/abstraction-period`
 *
 * @param {string} sessionId - The UUID of the current session
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function viewAbstractionPeriodService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = AbstractionPeriodPresenter(session)

  return {
    ...pageData
  }
}
