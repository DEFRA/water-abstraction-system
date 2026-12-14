/**
 * Routes for the /licence-monitoring-station endpoints
 *
 * @module LicenceMonitoringStationRoutes
 */

import { submitRemove, viewRemove } from '../controllers/licence-monitoring-stations.controller.js'

export default [
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewRemove
    },
    path: '/licence-monitoring-stations/{licenceMonitoringStationId}/remove'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitRemove
    },
    path: '/licence-monitoring-stations/{licenceMonitoringStationId}/remove'
  }
]
