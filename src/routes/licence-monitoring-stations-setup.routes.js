/**
 * Routes for the /licence-monitoring-stations/setup endpoints
 *
 * @module LicenceMonitoringStationSetupRoutes
 */

import {
  setup,
  submitAbstractionPeriod,
  submitCancel,
  submitCheck,
  submitFullCondition,
  submitLicenceNumber,
  submitStopOrReduce,
  submitThresholdAndUnit,
  viewAbstractionPeriod,
  viewCancel,
  viewCheck,
  viewFullCondition,
  viewLicenceNumber,
  viewStopOrReduce,
  viewThresholdAndUnit
} from '../controllers/licence-monitoring-stations-setup.controller.js'

export default [
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: setup
    },
    path: '/licence-monitoring-stations/setup'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewThresholdAndUnit
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitThresholdAndUnit
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/threshold-and-unit'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewStopOrReduce
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitStopOrReduce
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/stop-or-reduce'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewLicenceNumber
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/licence-number'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitLicenceNumber
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/licence-number'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewFullCondition
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/full-condition'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitFullCondition
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/full-condition'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewAbstractionPeriod
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/abstraction-period'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitAbstractionPeriod
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/abstraction-period'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewCancel
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/cancel'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitCancel
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/cancel'
  },
  {
    method: 'GET',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: viewCheck
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/check'
  },
  {
    method: 'POST',
    options: {
      auth: {
        access: {
          scope: ['manage_gauging_station_licence_links']
        }
      },
      handler: submitCheck
    },
    path: '/licence-monitoring-stations/setup/{sessionId}/check'
  }
]
