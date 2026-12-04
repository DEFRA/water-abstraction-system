/**
 * Fetches the years that have licences flagged for supplementary billing for the given region
 * @module FetchLicenceSupplementaryYearsDal
 */

import LicenceSupplementaryYearModel from 'water-abstraction-engine/models/licence-supplementary-year.model.js'

/**
 * Fetches the years that have licences flagged for supplementary billing for the given region
 *
 * @param {string} regionId - UUID of the region to check
 * @param {boolean} twoPartTariff - Whether the supplementary billing is for two-part tariff
 *
 * @returns {Promise<object[]>} An array of distinct years flagged for supplementary billing in descending order
 */
export default async function fetchLicenceSupplementaryYearsDal(regionId, twoPartTariff) {
  return LicenceSupplementaryYearModel.query()
    .distinct('financialYearEnd')
    .innerJoinRelated('licence')
    .where('twoPartTariff', twoPartTariff)
    .where('regionId', regionId)
    .orderBy('financialYearEnd', 'desc')
}
