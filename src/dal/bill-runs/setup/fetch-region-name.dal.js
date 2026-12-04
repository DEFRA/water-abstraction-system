/**
 * Fetches the regions display name
 * @module FetchRegionNameDal
 */

import RegionModel from 'water-abstraction-engine/models/region.model.js'

/**
 * Fetches the regions display name
 *
 * @param {string} regionId - UUID of the region to check
 *
 * @returns {Promise<module:RegionModel>} The matching region
 */
export default async function fetchRegionNameDal(regionId) {
  return RegionModel.query().findById(regionId).select('displayName')
}
