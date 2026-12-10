/**
 * Orchestrates fetching and presenting the data for the `/licence-monitoring-stations/setup/{sessionId}/licence-number`
 * page
 *
 * @module ViewLicenceNumberService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import LicenceNumberPresenter from '../../../presenters/licence-monitoring-stations/setup/licence-number.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the `/licence-monitoring-stations/setup/{sessionId}/licence-number` page
 *
 * @param {string} sessionId
 *
 * @returns {Promise<object>} - The data formatted for the view template
 */
export default async function viewLicenceNumberService(sessionId) {
  const session = await FetchSessionDal(sessionId)

  const pageData = LicenceNumberPresenter(session)

  return {
    ...pageData
  }
}
