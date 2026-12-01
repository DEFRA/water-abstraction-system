/**
 * Handles user submission for the review charge reference authorised page
 * @module SubmitAuthorisedService
 */

import AuthorisedPresenter from '../../../presenters/bill-runs/review/authorised.presenter.js'
import AuthorisedValidator from '../../../validators/bill-runs/review/authorised.validator.js'
import FetchReviewChargeReferenceDal from '../../../dal/bill-runs/review/fetch-review-charge-reference.dal.js'
import UpdateReviewChargeReferenceDal from '../../../dal/bill-runs/review/update-review-charge-reference.dal.js'

/**
 * Orchestrates validating the data for the amend authorised volume page and patching the db value
 *
 * @param {string} reviewChargeReferenceId - The UUID of the review charge reference being updated
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} An empty object if there are no errors else the page data for the page including the
 * validation error details
 */
export default async function submitAuthorisedService(reviewChargeReferenceId, yar, payload) {
  const validationResult = _validate(payload)

  const { amendedAuthorisedVolume } = payload

  if (!validationResult) {
    await _save(amendedAuthorisedVolume, reviewChargeReferenceId)

    yar.flash('banner', 'The authorised volume for this licence have been updated')

    return {}
  }

  const reviewChargeReference = await FetchReviewChargeReferenceDal(reviewChargeReferenceId)
  const pageData = AuthorisedPresenter(reviewChargeReference)

  return {
    activeNavBar: 'bill-runs',
    amendedAuthorisedVolume,
    error: validationResult,
    ...pageData
  }
}

async function _save(amendedAuthorisedVolume, reviewChargeReferenceId) {
  await UpdateReviewChargeReferenceDal({ amendedAuthorisedVolume }, reviewChargeReferenceId)
}

function _validate(payload) {
  const validation = AuthorisedValidator(payload)

  if (!validation.error) {
    return null
  }

  const { message } = validation.error.details[0]

  return {
    text: message
  }
}
