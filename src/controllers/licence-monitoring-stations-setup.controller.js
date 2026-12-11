/**
 * Controller for /licence-monitoring-stations/setup endpoints
 * @module LicenceMonitoringStationSetupController
 */

import InitiateSessionService from '../services/licence-monitoring-stations/setup/initiate-session.service.js'
import SubmitAbstractionPeriodService from '../services/licence-monitoring-stations/setup/submit-abstraction-period.service.js'
import SubmitCancelService from '../services/licence-monitoring-stations/setup/submit-cancel.service.js'
import SubmitCheckService from '../services/licence-monitoring-stations/setup/submit-check.service.js'
import SubmitFullConditionService from '../services/licence-monitoring-stations/setup/submit-full-condition.service.js'
import SubmitLicenceNumberService from '../services/licence-monitoring-stations/setup/submit-licence-number.service.js'
import SubmitStopOrReduceService from '../services//licence-monitoring-stations/setup/submit-stop-or-reduce.service.js'
import SubmitThresholdAndUnitService from '../services/licence-monitoring-stations/setup/submit-threshold-and-unit.service.js'
import ViewAbstractionPeriodService from '../services/licence-monitoring-stations/setup/view-abstraction-period.service.js'
import ViewCancelService from '../services/licence-monitoring-stations/setup/view-cancel.service.js'
import ViewCheckService from '../services/licence-monitoring-stations/setup/view-check.service.js'
import ViewFullConditionService from '../services/licence-monitoring-stations/setup/view-full-condition.service.js'
import ViewLicenceNumberService from '../services/licence-monitoring-stations/setup/view-licence-number.service.js'
import ViewStopOrReduceService from '../services/licence-monitoring-stations/setup/view-stop-or-reduce.service.js'
import ViewThresholdAndUnitService from '../services/licence-monitoring-stations/setup/view-threshold-and-unit.service.js'

export async function setup(request, h) {
  const { monitoringStationId } = request.payload

  const sessionId = await InitiateSessionService(monitoringStationId)

  return h.redirect(`/system/licence-monitoring-stations/setup/${sessionId}/threshold-and-unit`)
}

export async function submitAbstractionPeriod(request, h) {
  const {
    params: { sessionId },
    payload,
    yar
  } = request

  const pageData = await SubmitAbstractionPeriodService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/abstraction-period.njk`, pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitCancel(request, h) {
  const { sessionId } = request.params

  const { redirectUrl } = await SubmitCancelService(sessionId)

  return h.redirect(redirectUrl)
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
    payload,
    yar
  } = request

  const pageData = await SubmitFullConditionService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/full-condition.njk`, pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitLicenceNumber(request, h) {
  const {
    params: { sessionId },
    payload,
    yar
  } = request

  const pageData = await SubmitLicenceNumberService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/licence-number.njk`, pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitStopOrReduce(request, h) {
  const {
    params: { sessionId },
    payload,
    yar
  } = request

  const pageData = await SubmitStopOrReduceService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view(`licence-monitoring-stations/setup/stop-or-reduce.njk`, pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function submitThresholdAndUnit(request, h) {
  const {
    params: { sessionId },
    payload,
    yar
  } = request

  const pageData = await SubmitThresholdAndUnitService(sessionId, payload, yar)

  if (pageData.error) {
    return h.view('licence-monitoring-stations/setup/threshold-and-unit.njk', pageData)
  }

  return h.redirect(pageData.redirectUrl)
}

export async function viewAbstractionPeriod(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewAbstractionPeriodService(sessionId)

  return h.view('licence-monitoring-stations/setup/abstraction-period.njk', pageData)
}

export async function viewCancel(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewCancelService(sessionId)

  return h.view(`licence-monitoring-stations/setup/cancel.njk`, pageData)
}

export async function viewCheck(request, h) {
  const {
    params: { sessionId },
    yar
  } = request

  const pageData = await ViewCheckService(sessionId, yar)

  return h.view(`licence-monitoring-stations/setup/check.njk`, pageData)
}

export async function viewFullCondition(request, h) {
  const { sessionId } = request.params

  const pageData = await ViewFullConditionService(sessionId)

  return h.view(`licence-monitoring-stations/setup/full-condition.njk`, pageData)
}

export async function viewLicenceNumber(request, h) {
  const { sessionId } = request.params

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
