/**
 * Updates the amended allocated volume for a review charge element
 * @module UpdateReviewChargeElementDal
 */

import ReviewChargeElementModel from 'water-abstraction-engine/models/review-charge-element.model.js'

/**
 * Updates the amended allocated volume for a review charge element
 *
 * @param {string} amendedAllocated - The amended allocated volume to save against the review charge element
 * @param {string} reviewChargeElementId - The UUID of the review charge element to update
 */
export default async function updateReviewChargeElementDal(amendedAllocated, reviewChargeElementId) {
  await ReviewChargeElementModel.query().findById(reviewChargeElementId).patch({ amendedAllocated })
}
