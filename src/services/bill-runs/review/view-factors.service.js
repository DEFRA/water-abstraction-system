/**
 * Orchestrates page data for the '/bill-runs/review/charge-reference/{reviewChargeReferenceId}/factors' page
 * @module ViewFactorsService
 */

import FactorsPresenter from '../../../presenters/bill-runs/review/factors.presenter.js'
import FetchReviewChargeReferenceDal from '../../../dal/bill-runs/review/fetch-review-charge-reference.dal.js'

/**
 * Orchestrates page data for the '/bill-runs/review/charge-reference/{reviewChargeReferenceId}/factors' page
 *
 * @param {string} reviewChargeReferenceId - The UUID of the review charge reference whose factors are being amended
 *
 * @returns {Promise<object>} the 'pageData' needed for the review charge reference factors page
 */
export default async function viewFactorsService(reviewChargeReferenceId) {
  const reviewChargeReference = await FetchReviewChargeReferenceDal(reviewChargeReferenceId)

  const pageData = FactorsPresenter(reviewChargeReference)

  return {
    activeNavBar: 'bill-runs',
    ...pageData
  }
}
