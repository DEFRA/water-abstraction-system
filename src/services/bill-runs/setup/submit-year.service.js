/**
 * Handles the user submission for the `/bill-runs/setup/{sessionId}/year` page
 * @module SubmitYearService
 */

import FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

import FetchLicenceSupplementaryYearsDal from '../../../dal/bill-runs/setup/fetch-licence-supplementary-years.dal.js'
import YearPresenter from '../../../presenters/bill-runs/setup/year.presenter.js'
import YearValidator from '../../../validators/bill-runs/setup/year.validator.js'

/**
 * Handles the user submission for the `/bill-runs/setup/{sessionId}/year` page
 *
 * It first retrieves the session instance for the setup bill run journey in progress. It then validates the payload of
 * the submitted request.
 *
 * If there is no validation error it will save the selected value to the session then return an object with a
 * `setupComplete:` property. If the year is not PRESROC this will be true. Else it will be false. The fact the property
 * exists will tell the controller the submission was successful. Whether the property `setupComplete:` is true or false
 * will be used to determine which page to direct the user to next.
 *
 * If there is a validation error it is combined with the output of the presenter to generate the page data needed to
 * re-render the view with an error message.
 *
 * @param {string} sessionId - The UUID of the current session
 * @param {object} payload - The submitted form data
 *
 * @returns {Promise<object>} An object with a `setupComplete:` property if there are no errors else the page data for
 * the year page including the validation error details
 */
export default async function submitYearService(sessionId, payload) {
  const session = await FetchSessionDal(sessionId)

  const validationResult = _validate(payload)

  if (!validationResult) {
    await _save(session, payload)

    return { setupComplete: ['2026', '2025', '2024', '2023'].includes(session.year) }
  }

  const regionId = session.region
  const twoPartTariffSupplementary = session.type === 'two_part_supplementary'
  const licenceSupplementaryYears = await FetchLicenceSupplementaryYearsDal(regionId, twoPartTariffSupplementary)

  const pageData = YearPresenter(licenceSupplementaryYears, session)

  return {
    activeNavBar: 'bill-runs',
    error: validationResult,
    ...pageData
  }
}

async function _save(session, payload) {
  session.year = payload.year

  return session.$update()
}

function _validate(payload, regions) {
  const validation = YearValidator(payload, regions)

  if (!validation.error) {
    return null
  }

  const { message } = validation.error.details[0]

  return {
    text: message
  }
}
