/**
 * Orchestrates fetching and presenting the data for the '/bill-runs/review/licence/{reviewLicenceId}/remove' page
 * @module ViewRemoveService
 */

import FetchRemoveReviewLicenceDal from '../../../dal/bill-runs/review/fetch-remove-review-licence.dal.js'
import RemovePresenter from '../../../presenters/bill-runs/review/remove.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/bill-runs/review/licence/{reviewLicenceId}/remove' page
 *
 * @param {string} reviewLicenceId - The UUID of the licence that is being removed from the bill run
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewRemoveService(reviewLicenceId) {
  const reviewLicence = await FetchRemoveReviewLicenceDal(reviewLicenceId)

  const pageData = RemovePresenter(reviewLicence)

  return {
    activeNavBar: 'bill-runs',
    ...pageData
  }
}
