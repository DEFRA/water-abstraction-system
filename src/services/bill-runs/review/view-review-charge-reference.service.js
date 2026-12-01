/**
 * Orchestrates page data for the '/bill-runs/review/charge-reference/{reviewChargeReferenceId}' page
 * @module ViewReviewChargeReferenceService
 */

import FetchReviewChargeReferenceDal from '../../../dal/bill-runs/review/fetch-review-charge-reference.dal.js'
import ReviewChargeReferencePresenter from '../../../presenters/bill-runs/review/review-charge-reference.presenter.js'

/**
 * Orchestrates page data for the '/bill-runs/review/charge-reference/{reviewChargeReferenceId}' page
 *
 * @param {string} reviewChargeReferenceId - The UUID of the charge reference being reviewed
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 *
 * @returns {Promise<object>} the 'pageData' needed for the review charge reference page. It contains details of the
 * bill run, charge reference and the charge adjustments
 */
export default async function viewReviewChargeReferenceService(reviewChargeReferenceId, yar) {
  const reviewChargeReference = await FetchReviewChargeReferenceDal(reviewChargeReferenceId)

  const [bannerMessage] = yar.flash('banner')
  const [chargeMessage] = yar.flash('charge')

  const pagedata = ReviewChargeReferencePresenter(reviewChargeReference)

  return {
    activeNavBar: 'bill-runs',
    bannerMessage,
    chargeMessage,
    ...pagedata
  }
}
