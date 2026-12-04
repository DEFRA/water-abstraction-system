/**
 * Fetches the latest sent annual bill run financial year end for a given region
 * @module FetchLatestSentAnnualBillRunYearDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'
import { determineCurrentFinancialYear } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Fetches the latest sent annual bill run financial year end for a given region
 *
 * We would never have an annual bill run with a toFinancialYearEnding greater than the current one in a 'real'
 * environment. But we often manipulate bill run dates whilst testing to move annual bill runs out of the
 * way. We would hate to break this ability so we have logic to only look at sent annual bill runs with an end year
 * less than or equal to the current financial end year.
 *
 * We only expect to get a null billRun in non-production environments. When the batch type is supplementary we
 * have to work back to when the last annual bill run for that region was sent. This becomes the financial year end
 * that can be used for the supplementary bill run.
 *
 * But in some non-production environments a region might not have an annual bill run at all. When this is the case
 * billRun will be null. This used to throw an error that we let appear in the UI. We didn't want to add code for an
 * impossible situation. But even though this issue has been known about for a long time, we still get pings from
 * folks telling us 'change X has broken billing'. So, we now return 0 here when this happens, so we can handle it
 * gracefully and avoid the pings!
 *
 * @param {string} regionId - The UUID of the selected region
 *
 * @returns {Promise<number>} The financial year end of the latest 'sent' annual bill run for the region, else 0
 */
export default async function fetchLatestSentAnnualBillRunYearDal(regionId) {
  const currentFinancialYear = determineCurrentFinancialYear()
  const currentFinancialYearEnd = currentFinancialYear.endDate.getFullYear()

  const billRun = await BillRunModel.query()
    .select(['id', 'toFinancialYearEnding'])
    .where('regionId', regionId)
    .where('batchType', 'annual')
    .where('status', 'sent')
    .where('toFinancialYearEnding', '<=', currentFinancialYearEnd)
    .orderBy('toFinancialYearEnding', 'desc')
    .limit(1)
    .first()

  return billRun ? billRun.toFinancialYearEnding : 0
}
