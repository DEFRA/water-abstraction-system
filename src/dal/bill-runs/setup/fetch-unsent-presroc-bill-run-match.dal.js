/**
 * Fetches the first matching unsent PRESROC bill run for a given region and financial year
 * @module FetchUnsentPresrocBillRunMatchDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches the first matching unsent PRESROC bill run for a given region and financial year
 *
 * @param {string} regionId - The UUID of the selected region
 * @param {string} toFinancialYearEnding - The financial year to match
 *
 * @returns {Promise<module:BillRunModel>} The matching bill run
 */
export default async function fetchUnsentPresrocBillRunMatchDal(regionId, toFinancialYearEnding) {
  return BillRunModel.query()
    .select(['id', 'batchType', 'billRunNumber', 'createdAt', 'scheme', 'status', 'summer', 'toFinancialYearEnding'])
    .where('scheme', 'alcs')
    .where('regionId', regionId)
    .where('toFinancialYearEnding', '<=', toFinancialYearEnding)
    .whereIn('status', ['queued', 'processing', 'ready', 'review'])
    .orderBy([{ column: 'createdAt', order: 'desc' }])
    .withGraphFetched('region')
    .modifyGraph('region', (builder) => {
      builder.select(['id', 'displayName'])
    })
    .limit(1)
    .first()
}
