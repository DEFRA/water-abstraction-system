// Test framework
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceMonitoringStationHelper from 'water-abstraction-engine/test/helpers/licence-monitoring-station.helper.js'
import LicenceVersionPurposeConditionHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition.helper.js'
import LicenceVersionPurposeConditionTypeHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition-type.helper.js'
import MonitoringStationHelper from 'water-abstraction-engine/test/helpers/monitoring-station.helper.js'

// Thing under test
import FetchLicenceMonitoringStationDal from '../../../src/dal/licence-monitoring-stations/fetch-licence-monitoring-station.dal.js'

describe('Licence Monitoring Stations - Fetch Licence Monitoring Station dal', () => {
  let licence
  let monitoringStation

  beforeAll(async () => {
    licence = await LicenceHelper.add()
    monitoringStation = await MonitoringStationHelper.add({
      catchmentName: 'The Catchment',
      label: 'The Monitoring Station',
      riverName: 'The River'
    })
  })

  describe('when a matching licence monitoring station exists that is linked to a condition', () => {
    let licenceMonitoringStation
    let licenceVersionPurposeCondition

    beforeEach(async () => {
      const { id: licenceVersionPurposeConditionTypeId } = LicenceVersionPurposeConditionTypeHelper.select(22)

      licenceVersionPurposeCondition = await LicenceVersionPurposeConditionHelper.add({
        licenceVersionPurposeConditionTypeId
      })

      licenceMonitoringStation = await LicenceMonitoringStationHelper.add({
        createdAt: new Date('2025-05-20'),
        licenceId: licence.id,
        licenceVersionPurposeConditionId: licenceVersionPurposeCondition.id,
        monitoringStationId: monitoringStation.id,
        restrictionType: 'reduce'
      })
    })

    it('returns the matching data', async () => {
      const result = await FetchLicenceMonitoringStationDal(licenceMonitoringStation.id)

      expect(result).toEqual({
        id: licenceMonitoringStation.id,
        licence: {
          id: licence.id,
          licenceRef: licence.licenceRef
        },
        licenceVersionPurposeCondition: {
          externalId: licenceVersionPurposeCondition.externalId,
          licenceVersionPurposeConditionType: {
            displayTitle: 'Flow cessation condition'
          }
        },
        measureType: 'flow',
        monitoringStation: {
          catchmentName: 'The Catchment',
          id: monitoringStation.id,
          label: 'The Monitoring Station',
          riverName: 'The River'
        },
        restrictionType: 'reduce',
        thresholdUnit: 'm3/s',
        thresholdValue: 100
      })
    })
  })

  describe('when a matching licence monitoring station exists that is NOT linked to a condition', () => {
    let licenceMonitoringStation

    beforeEach(async () => {
      licenceMonitoringStation = await LicenceMonitoringStationHelper.add({
        createdAt: new Date('2025-05-20'),
        licenceId: licence.id,
        monitoringStationId: monitoringStation.id,
        restrictionType: 'reduce'
      })
    })

    it('returns the matching data', async () => {
      const result = await FetchLicenceMonitoringStationDal(licenceMonitoringStation.id)

      expect(result).toEqual({
        id: licenceMonitoringStation.id,
        licence: {
          id: licence.id,
          licenceRef: licence.licenceRef
        },
        licenceVersionPurposeCondition: null,
        measureType: 'flow',
        monitoringStation: {
          catchmentName: 'The Catchment',
          id: monitoringStation.id,
          label: 'The Monitoring Station',
          riverName: 'The River'
        },
        restrictionType: 'reduce',
        thresholdUnit: 'm3/s',
        thresholdValue: 100
      })
    })
  })
})
