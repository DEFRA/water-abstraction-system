/**
 * Updates a review charge reference record
 * @module UpdateReviewChargeReferenceDal
 */

import ReviewChargeReferenceModel from 'water-abstraction-engine/models/review-charge-reference.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Updates a review charge reference record
 *
 * @param {object} dataToPatch - An object containing the data to patch
 * @param {string} reviewChargeReferenceId - The UUID of the review charge reference to update
 */
export default async function updateReviewChargeReferenceDal(dataToPatch, reviewChargeReferenceId) {
  await ReviewChargeReferenceModel.query()
    .findById(reviewChargeReferenceId)
    .patch({ ...dataToPatch, updatedAt: timestampForPostgres() })
}
