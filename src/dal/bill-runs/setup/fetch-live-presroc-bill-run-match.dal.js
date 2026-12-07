/**
 * Fetches the latest 'live' PRESROC bill run for the supplied region and financial year
 * @module FetchLivePresrocBillRunMatchDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches the latest 'live' PRESROC bill run for the supplied region and financial year
 *
 * A bill run is 'live' if its status is queued, processing, ready or review. We have to check for live bill runs when
 * setting up a new one, as we only allow one 'live' bill run per region and financial year.
 *
 * @param {string} regionId - UUID of the region to check
 * @param {string} toFinancialYearEnding - The end year of the financial period
 *
 * @returns {Promise<module:BillRunModel>} The latest 'live' PRESROC bill run
 */
export default async function fetchLivePresrocBillRunMatchDal(regionId, toFinancialYearEnding) {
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
