/**
 * Orchestrates fetching and presenting the data for
 * `/licence-monitoring-stations/{licenceMonitoringStationId}/remove` page
 * @module ViewRemoveService
 */

import FetchLicenceMonitoringStationDal from '../../dal/licence-monitoring-stations/fetch-licence-monitoring-station.dal.js'
import RemovePresenter from '../../presenters/licence-monitoring-stations/remove.presenter.js'

/**
 * Orchestrates fetching and presenting the data for
 * `/licence-monitoring-stations/{licenceMonitoringStationId}/remove` page
 *
 * It fetches details of the licence monitoring station tag to be removed.
 *
 * @param {string} licenceMonitoringStationId - The UUID of the licence monitoring station record
 *
 * @returns {Promise<object>} The view data for the remove licence tag page
 */
export default async function viewRemoveService(licenceMonitoringStationId) {
  const licenceMonitoringStation = await FetchLicenceMonitoringStationDal(licenceMonitoringStationId)

  const formattedData = RemovePresenter(licenceMonitoringStation)

  return {
    ...formattedData
  }
}
