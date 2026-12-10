/**
 * Controller for /licence-monitoring-station endpoints
 * @module LicenceMonitoringStationController
 */

import SubmitRemoveService from '../services/licence-monitoring-stations/submit-remove.service.js'
import ViewRemoveService from '../services/licence-monitoring-stations/view-remove.service.js'

export async function submitRemove(request, h) {
  const { licenceMonitoringStationId } = request.params
  const { licenceRef, monitoringStationId } = request.payload

  await SubmitRemoveService(licenceMonitoringStationId, licenceRef, request.yar)

  return h.redirect(`/system/monitoring-stations/${monitoringStationId}`)
}

export async function viewRemove(request, h) {
  const { licenceMonitoringStationId } = request.params

  const pageData = await ViewRemoveService(licenceMonitoringStationId)

  return h.view('licence-monitoring-stations/remove.njk', pageData)
}
