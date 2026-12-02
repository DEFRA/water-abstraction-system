/**
 * Updates the amended allocated volume for a review charge element
 * @module UpdateReviewChargeElementDal
 */

import ReviewChargeElementModel from 'water-abstraction-engine/models/review-charge-element.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Updates the amended allocated volume for a review charge element
 *
 * @param {object} dataToPatch - An object containing the data to patch
 * @param {string} reviewChargeElementId - The UUID of the review charge element to update
 */
export default async function updateReviewChargeElementDal(dataToPatch, reviewChargeElementId) {
  await ReviewChargeElementModel.query()
    .findById(reviewChargeElementId)
    .patch({ ...dataToPatch, updatedAt: timestampForPostgres() })
}
