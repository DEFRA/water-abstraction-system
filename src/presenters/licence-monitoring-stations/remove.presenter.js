/**
 * Format data for the `/licence-monitoring-stations/{licenceMonitoringStationId}/remove` page
 * @module RemovePresenter
 */

import { formatRestrictionType, formatValueUnit } from 'water-abstraction-engine/presenters/base.presenter.js'

/**
 * Format data for the `/licence-monitoring-stations/{licenceMonitoringStationId}/remove` page
 *
 * @param {module:LicenceMonitoringStationModel} licenceMonitoringStation - The licence monitoring station and
 * associated data
 *
 * @returns {object} page data needed by the view template
 */
export default function removePresenter(licenceMonitoringStation) {
  const {
    licence,
    licenceVersionPurposeCondition,
    measureType,
    monitoringStation,
    restrictionType,
    thresholdUnit,
    thresholdValue
  } = licenceMonitoringStation

  return {
    backLink: `/system/monitoring-stations/${monitoringStation.id}/licence/${licence.id}`,
    licenceConditionTitle: `Hands off ${measureType} threshold`,
    licenceRef: licence.licenceRef,
    linkedCondition: _linkedConditionDetails(licenceVersionPurposeCondition),
    monitoringStationId: monitoringStation.id,
    pageTitle: "You're about to remove the tag for this licence",
    station: _monitoringStationName(monitoringStation),
    threshold: formatValueUnit(thresholdValue, thresholdUnit),
    type: formatRestrictionType(restrictionType),
    Watercourse: monitoringStation.catchmentName
  }
}

function _linkedConditionDetails(licenceVersionPurposeCondition) {
  if (licenceVersionPurposeCondition) {
    const { externalId, licenceVersionPurposeConditionType } = licenceVersionPurposeCondition

    // Get the last set digits from the externalId
    const lastDigits = externalId.split(':').pop()

    return `${licenceVersionPurposeConditionType.displayTitle}, NALD ID ${lastDigits}`
  }

  return 'Not linked to a condition'
}

function _monitoringStationName(monitoringStation) {
  const { label, riverName } = monitoringStation

  if (riverName) {
    return `${riverName} at ${label}`
  }

  return label
}
