/**
 * Fetches data for a single bill run to be used during the review process by `ProcessBillRunPostRemoveService`
 * @module FetchBillRunDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches data for a single bill run to be used during the review process by `ProcessBillRunPostRemoveService`
 *
 * We don't need all these fields for the logic in the `ProcessBillRunPostRemoveService`. But if we have to trigger the
 * TPT supplementary generate service, then it will need an instance of the bill run with all this extra data.
 *
 * @param {string} billRunId - The UUID for the bill run to fetch
 *
 * @returns {Promise<object>} the matching instance of BillRunModel
 */
export default async function fetchBillRunDal(billRunId) {
  return BillRunModel.query()
    .findById(billRunId)
    .select(['id', 'batchType'])
    .withGraphFetched('reviewLicences')
    .modifyGraph('reviewLicences', (reviewLicencesBuilder) => {
      reviewLicencesBuilder.select(['id'])
    })
}
