/**
 * Fetches the first matching two-part tariff annual bill run for a given region and financial year
 * @module FetchTptAnnualBillRunMatchDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Fetches the first matching two-part tariff annual bill run for a given region and financial year
 *
 * @param {string} regionId - UUID of the region to check
 * @param {boolean} summer - Applies only to PRESROC two-part tariff. Whether the bill run is summer or winter
 * all-year
 * @param {number} toFinancialYearEnding - The end year of the financial period
 *
 * @returns {Promise<module:BillRunModel>} The matching bill run
 */
export default async function fetchTptAnnualBillRunMatchDal(regionId, summer, toFinancialYearEnding) {
  return BillRunModel.query()
    .select(['id', 'batchType', 'billRunNumber', 'createdAt', 'scheme', 'status', 'summer', 'toFinancialYearEnding'])
    .where('regionId', regionId)
    .where('batchType', 'two_part_tariff')
    .where('toFinancialYearEnding', toFinancialYearEnding)
    .whereNotIn('status', ['cancel', 'empty', 'error'])
    .where('summer', summer)
    .orderBy([
      { column: 'toFinancialYearEnding', order: 'desc' },
      { column: 'createdAt', order: 'desc' }
    ])
    .withGraphFetched('region')
    .modifyGraph('region', (builder) => {
      builder.select(['id', 'displayName'])
    })
    .limit(1)
    .first()
}
