/**
 * Updates a review licence record
 * @module UpdateReviewLicenceDal
 */

import ReviewLicenceModel from 'water-abstraction-engine/models/review-licence.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Updates a review licence record
 *
 * @param {object} dataToPatch - An object containing the data to patch
 * @param {string} reviewLicenceId - The UUID of the review licence to update
 */
export default async function updateReviewLicenceDal(dataToPatch, reviewLicenceId) {
  await ReviewLicenceModel.query()
    .findById(reviewLicenceId)
    .patch({ ...dataToPatch, updatedAt: timestampForPostgres() })
}
