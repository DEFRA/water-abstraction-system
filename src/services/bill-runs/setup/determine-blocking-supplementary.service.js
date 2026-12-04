/**
 * Determines if an existing bill run will block a user from creating a new supplementary bill run
 * @module DetermineBlockingSupplementaryService
 */

import { engineTriggers } from 'water-abstraction-engine/lib/static-lookups.lib.js'

import FetchLatestSentAnnualBillRunYearDal from '../../../dal/bill-runs/setup/fetch-latest-sent-annual-bill-run-year.dal.js'
import FetchUnsentPresrocBillRunMatchDal from '../../../dal/bill-runs/setup/fetch-unsent-presroc-bill-run-match.dal.js'
import FetchUnsentSrocBillRunMatchDal from '../../../dal/bill-runs/setup/fetch-unsent-sroc-bill-run-match.dal.js'

const LAST_PRESROC_YEAR = 2022

/**
 * Determines if an existing bill run will block a user from creating a new supplementary bill run
 *
 * It first needs to determine what financial year the bill run will be for. Supplementary is always assumed to be for
 * the current year, but this can change. We want our users to be able to create supplementary bill runs all year round.
 * However, when the financial year switches over if the annual bill run for a region has not been run, creating a
 * supplementary will cause problems.
 *
 * Annual bill runs do not take into account what has been billed that year. They just work through the valid charge
 * versions for the region and financial year, generate the transactions and send them to the Charging Module API to
 * create a charge and a bill run.
 *
 * Because of this if a supplementary is created _before_ the annual, customers will get charged twice. So, to avoid
 * this when a user is attempting to create a supplementary bill run we have to determine when the last 'sent' annual
 * bill run was. If its end year matches the current year we do nothing.
 *
 * If it doesn't, we 'bump' the financial end year to back to the year of the last annual bill run.
 *
 * > In production this will always result in a year being found. In non-production though this can result in 0
 * > returned, because a region does not have an annual bill run record.
 *
 * Next unlike the annual batch types, you can create as many supplementary bill runs per region, per financial year as
 * you like!
 *
 * However, it is complicated by the fact supplementary has to cover a 6 year period and in 1 April 2022 the charge
 * scheme changed. This means a PRESROC (old engine), and an SROC (current engine) bill run has to be created when
 * setting up a supplementary bill run.
 *
 * Because of this, we may get multiple matches, or just one. If we get a match for both an SROC and PRESROC bill run
 * the supplementary bill run will be blocked. But if we get just one match, only that charge scheme's bill run is
 * blocked. For example, if we find an SROC bill run in progress, but no match for PRESROC, we'll allow the user to
 * proceed and we'll just trigger the old engine.
 *
 * We don't match against batch type two-part tariff because these do not impact supplementary. So, we are just checking
 * for any annual or supplementary bill runs with a status of 'queued', 'processing', 'ready', or 'review' in the
 * matching region and year because the rule of just one 'live' bill run applies.
 *
 * @param {string} regionId - UUID of the region a bill run is being created for
 *
 * @returns {Promise<object>} Any blocking matches for the bill run being created, the `toFinancialYearEnding` to use
 * when creating it, and which bill run engine to trigger the creation with (if any)
 */
export default async function determineBlockingSupplementaryService(regionId) {
  let toFinancialYearEnding = await FetchLatestSentAnnualBillRunYearDal(regionId)

  if (toFinancialYearEnding === 0) {
    return { matches: [], toFinancialYearEnding, trigger: engineTriggers.neither }
  }

  const srocMatch = await FetchUnsentSrocBillRunMatchDal(regionId, toFinancialYearEnding)
  const presrocMatch = await FetchUnsentPresrocBillRunMatchDal(regionId, LAST_PRESROC_YEAR)

  // Return both after filtering out any that is null
  const matches = [srocMatch, presrocMatch].filter(Boolean)

  const trigger = _trigger(matches, toFinancialYearEnding)

  // If we determined that only an old PRESROC bill run can be generated then the financial year ending can only be the
  // last PRESROC year
  if (trigger === engineTriggers.old) {
    toFinancialYearEnding = LAST_PRESROC_YEAR
  }

  return { matches, toFinancialYearEnding, trigger }
}

function _trigger(matches, toFinancialYearEnding) {
  if (matches.length === 2) {
    return engineTriggers.neither
  }

  if (matches.length === 0) {
    if (toFinancialYearEnding > LAST_PRESROC_YEAR) {
      return engineTriggers.both
    }

    // NOTE: This is protecting an edge case you can get in non-production environments, but not in production. There
    // are no blocking bill runs, but the last annual was a PRESROC. So, `toFinancialYearEnding` has been determined as
    // a PRESROC year. This means we should only allow the legacy supplementary bill run to be triggered.
    return engineTriggers.old
  }

  if (matches[0].scheme === 'alcs') {
    return engineTriggers.current
  }

  return engineTriggers.old
}
