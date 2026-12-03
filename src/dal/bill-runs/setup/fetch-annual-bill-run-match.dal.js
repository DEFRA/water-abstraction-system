/**
 * Fetches the first matching annual bill run for a given region and financial year
 * @module FetchAnnualBillRunMatchDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches the first matching annual bill run for a given region and financial year
 *
 * @param {string} regionId - The UUID of the selected region
 * @param {string} toFinancialYearEnding - The financial year to match
 *
 * @returns {Promise<module:BillRunModel>} The matching bill run
 */
export default async function fetchAnnualBillRunMatchDal(regionId, toFinancialYearEnding) {
  return BillRunModel.query()
    .select(['id', 'batchType', 'billRunNumber', 'createdAt', 'scheme', 'status', 'summer', 'toFinancialYearEnding'])
    .where('regionId', regionId)
    .where('batchType', 'annual')
    .where('toFinancialYearEnding', toFinancialYearEnding)
    .whereNotIn('status', ['cancel', 'empty', 'error'])
    .orderBy([{ column: 'createdAt', order: 'desc' }])
    .withGraphFetched('region')
    .modifyGraph('region', (builder) => {
      builder.select(['id', 'displayName'])
    })
    .limit(1)
    .first()
}
