/**
 * Updates the amended authorised volume for a review charge reference
 * @module UpdateReviewChargeReferenceDal
 */

import ReviewChargeReferenceModel from 'water-abstraction-engine/models/review-charge-reference.model.js'

/**
 * Updates the amended authorised volume for a review charge reference
 *
 * @param {string} amendedAuthorisedVolume - The amended authorised volume to save against the review charge reference
 * @param {string} reviewChargeReferenceId - The UUID of the review charge reference to update
 */
export default async function updateReviewChargeReferenceDal(amendedAuthorisedVolume, reviewChargeReferenceId) {
  await ReviewChargeReferenceModel.query().findById(reviewChargeReferenceId).patch({ amendedAuthorisedVolume })
}
