/**
 * Fetches SROC charge versions linked to licences flagged for inclusion in next SROC supplementary billing
 * @module FetchChargeVersionsService
 */

import FetchChargeVersionsDal from '../../../dal/bill-runs/supplementary/fetch-charge-versions.dal.js'

/**
 * Fetch all SROC charge versions to be processed as part of supplementary billing
 *
 * To be selected for billing charge versions must
 *
 * - be linked to a licence flagged for supplementary billing
 * - be linked to a licence which is linked to the selected region
 * - have the scheme 'sroc'
 * - have a start date before the end of the billing period
 * - not have a status of draft
 * - not be linked to a licence in the workflow
 *
 * From this initial result we extract an array of unique licence IDs and then remove any that are non-chargeable (we
 * need to know about them in order to unset the licence's sroc billing flag).
 *
 * @param {string} regionId - UUID of the region being billed that the licences must be linked to
 * @param {object} billingPeriod - Object with a `startDate` and `endDate` property representing the period being billed
 *
 * @returns {Promise<object>} Contains an array of unique licence IDs and array of charge versions to be processed
 */
export default async function fetchChargeVersionsService(regionId, billingPeriod) {
  const allChargeVersions = await FetchChargeVersionsDal(regionId, billingPeriod)

  return _extractLicenceIdsThenRemoveNonChargeableChargeVersions(allChargeVersions)
}

/**
 * Extract the `licenceId`s from all the charge versions before removing non-chargeable charge versions
 *
 * When a licence is made "non-chargeable" the supplementary billing flag gets set and a charge version created that
 * has no `invoice_account_id`. For the purpose of billing we are not interested in non-chargeable charge versions.
 * We are interested in the associated licences to ensure that their supplementary billing flag is unset.
 *
 * @private
 */
function _extractLicenceIdsThenRemoveNonChargeableChargeVersions(allChargeVersions) {
  const chargeVersions = []

  let licenceIdsForPeriod = []

  for (const chargeVersion of allChargeVersions) {
    licenceIdsForPeriod.push(chargeVersion.licence.id)

    if (chargeVersion.billingAccountId) {
      chargeVersions.push(chargeVersion)
    }
  }

  // NOTE: If a licence appears multiple times in the results it will be pushed multiple times into the array. We have
  // found a handy way to de-dupe an array of values is to create a new Set and then destructure it back to an array
  // of values.
  licenceIdsForPeriod = [...new Set(licenceIdsForPeriod)]

  return { chargeVersions, licenceIdsForPeriod }
}
