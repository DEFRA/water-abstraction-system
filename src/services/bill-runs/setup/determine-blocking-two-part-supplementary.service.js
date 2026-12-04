/**
 * Determines if an existing bill run will block a user from creating a new two-part supplementary bill run
 * @module DetermineBlockingTwoPartSupplementaryService
 */

import { engineTriggers } from 'water-abstraction-engine/lib/static-lookups.lib.js'

import FetchSentTptAnnualBillRunYearDal from '../../../dal/bill-runs/setup/fetch-sent-tpt-annual-bill-run-year.dal.js'
import FetchUnsentTptBillRunMatchDal from '../../../dal/bill-runs/setup/fetch-unsent-tpt-bill-run-match.dal.js'

/**
 * Determines if an existing bill run will block a user from creating a new two-part supplementary bill run
 *
 * It first needs to determine what financial year the bill run will be for. When creating a two-part tariff
 * supplementary bill run, a user selects a year from a list of options. The options are dynamic and based on data in
 * the `licence_supplementary_billing_years` table. When a 2PT licence gets flagged for supplementary, the record
 * captures what year the change applies from.
 *
 * These years are shown to the user, from which they will pick one. That then becomes the 'toFinancialEndYear' for the
 * current bill run, as long as there exists a 2PT annual bill run for the same region and year.
 *
 * Next unlike the annual batch types, you can create as many 2PT supplementary bill runs per region, per financial year
 * as you like!
 *
 * Even better, unlike normal supplementary, we are only looking at the year selected by the user, and only have to deal
 * with one charge scheme.
 *
 * This means our match check is purely for any 'live' two-part tariff bill runs in the same region and financial year,
 * because of the rule that disallows more than one live bill run at a time.
 *
 * > We return an array because the same checks for standard supplementary might return multiple matches. So, we keep
 * > the results consistent for the orchestrating service
 *
 * @param {string} regionId - UUID of the region a bill run is being created for
 * @param {number} year - The year selected by the user for the bill run
 *
 * @returns {Promise<object>} Any blocking matches for the bill run being created, the `toFinancialYearEnding` to use
 * when creating it, and which bill run engine to trigger the creation with (if any)
 */
export default async function determineBlockingTwoPartSupplementaryService(regionId, year) {
  const toFinancialYearEnding = await FetchSentTptAnnualBillRunYearDal(regionId, year)

  if (toFinancialYearEnding === 0) {
    return { matches: [], toFinancialYearEnding, trigger: engineTriggers.neither }
  }

  const match = await FetchUnsentTptBillRunMatchDal(regionId, toFinancialYearEnding)

  const matches = match ? [match] : []
  const trigger = match ? engineTriggers.neither : engineTriggers.current

  return { matches, toFinancialYearEnding, trigger }
}
