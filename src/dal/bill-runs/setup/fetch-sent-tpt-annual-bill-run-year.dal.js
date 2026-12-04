/**
 * Returns the financial year end if a two-part tariff annual bill run exists for the given region and year
 * @module FetchSentTptAnnualBillRunYearDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'

/**
 * Returns the financial year end if a two-part tariff annual bill run exists for the given region and year
 *
 * We only expect to get a null billRun in non-production environments. When the batch type is 2PT supplementary we have
 * to confirm that there is a 'sent' 2PT annual for the same region and year. Else we have to block the bill run from
 * being created.
 *
 * But in some non-production environments a region might not have a 2PT annual bill run at all. When this is the case
 * billRun will be null. This used to throw an error that we let appear in the UI. We didn't want to add code for an
 * impossible situation. But even though this issue has been known about for a long time, we still get pings from folks
 * telling us 'change X has broken billing'. So, we now return 0 here when this happens, so we can handle it gracefully
 * and avoid the pings!
 *
 * @param {string} regionId - The UUID of the selected region
 * @param {number} year - The year selected by the user for the bill run
 *
 * @returns {Promise<number>} The selected year if a 'sent' two-part tariff annual bill run exists for the region and
 * year, else 0
 */
export default async function fetchSentTptAnnualBillRunYearDal(regionId, year) {
  const billRun = await BillRunModel.query()
    .select(['id'])
    .where('regionId', regionId)
    .where('batchType', 'two_part_tariff')
    .where('status', 'sent')
    .where('toFinancialYearEnding', year)
    .limit(1)
    .first()

  return billRun ? year : 0
}
