/**
 * Controller for /licence-monitoring-stations/setup endpoints
 * @module LicenceMonitoringStationSetupController
 */

import InitiateSessionService from '../services/licence-monitoring-stations/setup/initiate-session.service.js'
import SubmitAbstractionPeriodService from '../services/licence-monitoring-stations/setup/submit-abstraction-period.service.js'
import SubmitCheckService from '../services/licence-monitoring-stations/setup/submit-check.service.js'
import SubmitFullConditionService from '../services/licence-monitoring-stations/setup/submit-full-condition.service.js'
import SubmitLicenceNumberService from '../services/licence-monitoring-stations/setup/submit-licence-number.service.js'
import SubmitStopOrReduceService from '../services//licence-monitoring-stations/setup/submit-stop-or-reduce.service.js'
import SubmitThresholdAndUnitService from '../services/licence-monitoring-stations/setup/submit-threshold-and-unit.service.js'
import ViewAbstractionPeriodService from '../services/licence-monitoring-stations/setup/view-abstraction-period.service.js'
import ViewCheckService from '../services/licence-monitoring-stations/setup/view-check.service.js'
import ViewFullConditionService from '../services/licence-monitoring-stations/setup/view-full-condition.service.js'
import ViewLicenceNumberService from '../services/licence-monitoring-stations/setup/view-licence-number.service.js'
import ViewStopOrReduceService from '../services/licence-monitoring-stations/setup/view-stop-or-reduce.service.js'
import ViewThresholdAndUnitService from '../services/licence-monitoring-stations/setup/view-threshold-and-unit.service.js'

export async function submitAbstractionPeriod(request, h) {
  const {
    params: { sessionId },
    payload
  } = request

  const pageData = await SubmitAbstractionPeriodService(sessionId, payload)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/abstraction-period.njk`, pageData)
  }

  // This is the last step in the journey so we will always move on to the check page
  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
}

export async function submitCheck(request, h) {
  const {
    params: { sessionId },
    yar
  } = request

  const { userId } = request.auth.credentials.user

  const monitoringStationId = await SubmitCheckService(sessionId, userId, yar)

  return h.redirect(`/system/monitoring-stations/${monitoringStationId}`)
}

export async function submitFullCondition(request, h) {
  const {
    params: { sessionId },
    payload
  } = request

  const pageData = await SubmitFullConditionService(sessionId, payload)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/full-condition.njk`, pageData)
  }

  // If the user selected a non-condition option then they must enter the abstraction period
  if (pageData.abstractionPeriod) {
    return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/abstraction-period`)
  }

  // Otherwise, they've reached the end of the journey so we send them to the check page
  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
}

export async function submitLicenceNumber(request, h) {
  const {
    params: { sessionId },
    payload
  } = request

  const pageData = await SubmitLicenceNumberService(sessionId, payload)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/licence-number.njk`, pageData)
  }

  if (pageData.checkPageVisited) {
    return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
  }

  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/full-condition`)
}

export async function submitSetup(request, h) {
  const { monitoringStationId } = request.payload

  const sessionId = await InitiateSessionService(monitoringStationId)

  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/threshold-and-unit`)
}

export async function submitStopOrReduce(request, h) {
  const {
    payload,
    params: { sessionId }
  } = request

  const pageData = await SubmitStopOrReduceService(sessionId, payload)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/stop-or-reduce.njk`, pageData)
  }

  if (pageData.checkPageVisited) {
    return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
  }

  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/licence-number`)
}

export async function submitThresholdAndUnit(request, h) {
  const {
    params: { sessionId },
    payload
  } = request

  const pageData = await SubmitThresholdAndUnitService(sessionId, payload)

  if (pageData.error) {
    return h.view('licence-monitoring-stations/setup/threshold-and-unit.njk', pageData)
  }

  if (pageData.checkPageVisited) {
    return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
  }

  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/stop-or-reduce`)
}

export async function viewAbstractionPeriod(request, h) {
  const {
    params: { sessionId }
  } = request

  const pageData = await ViewAbstractionPeriodService(sessionId)

  return h.view('licence-monitoring-stations/setup/abstraction-period.njk', pageData)
}

export async function viewCheck(request, h) {
  const {
    params: { sessionId }
  } = request

  const pageData = await ViewCheckService(sessionId)

  return h.view(`licence-monitoring-stations/setup/check.njk`, pageData)
}

export async function viewFullCondition(request, h) {
  const {
    params: { sessionId }
  } = request

  const pageData = await ViewFullConditionService(sessionId)

  return h.view(`licence-monitoring-stations/setup/full-condition.njk`, pageData)
}

export async function viewLicenceNumber(request, h) {
  const {
    params: { sessionId }
  } = request

  const pageData = await ViewLicenceNumberService(sessionId)

  return h.view(`licence-monitoring-stations/setup/licence-number.njk`, pageData)
}

export async function viewStopOrReduce(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewStopOrReduceService(sessionId)

  return h.view(`licence-monitoring-stations/setup/stop-or-reduce.njk`, pageData)
}

export async function viewThresholdAndUnit(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewThresholdAndUnitService(sessionId)

  return h.view('licence-monitoring-stations/setup/threshold-and-unit.njk', pageData)
}
