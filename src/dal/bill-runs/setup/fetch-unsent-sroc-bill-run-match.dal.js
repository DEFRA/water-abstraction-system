/**
 * Fetches the first matching unsent SROC bill run for a given region and financial year
 * @module FetchUnsentSrocBillRunMatchDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches the first matching unsent SROC bill run for a given region and financial year
 *
 * @param {string} regionId - The UUID of the selected region
 * @param {string} toFinancialYearEnding - The financial year to match
 *
 * @returns {Promise<module:BillRunModel>} The matching bill run
 */
export default async function fetchUnsentSrocBillRunMatchDal(regionId, toFinancialYearEnding) {
  return BillRunModel.query()
    .select(['id', 'batchType', 'billRunNumber', 'createdAt', 'scheme', 'status', 'summer', 'toFinancialYearEnding'])
    .where('scheme', 'sroc')
    .where('regionId', regionId)
    .where('toFinancialYearEnding', toFinancialYearEnding)
    .whereIn('batchType', ['annual', 'supplementary'])
    .whereIn('status', ['queued', 'processing', 'ready', 'review'])
    .orderBy([{ column: 'createdAt', order: 'desc' }])
    .withGraphFetched('region')
    .modifyGraph('region', (builder) => {
      builder.select(['id', 'displayName'])
    })
    .limit(1)
    .first()
}
