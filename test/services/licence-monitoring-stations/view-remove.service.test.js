// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Things we need to stub
import * as FetchLicenceMonitoringStationDal from '../../../src/dal/licence-monitoring-stations/fetch-licence-monitoring-station.dal.js'

// Thing under test
import ViewRemoveService from '../../../src/services/licence-monitoring-stations/view-remove.service.js'

describe('Licence Monitoring Stations - View Remove service', () => {
  const licenceId = '7603de03-8147-42a3-9579-3948cb781c91'
  const licenceMonitoringStationId = '294eb325-1694-40c4-bdb1-8bbe8ebee767'
  const monitoringStationId = '58a48c2a-f749-4831-af71-d86b74cb03b2'

  beforeEach(() => {
    const licenceMonitoringStation = {
      id: licenceMonitoringStationId,
      licence: {
        id: licenceId,
        licenceRef: '99/999/9999'
      },
      licenceVersionPurposeCondition: null,
      measureType: 'flow',
      monitoringStation: {
        catchmentName: 'The Catchment',
        id: monitoringStationId,
        label: 'The Monitoring Station',
        riverName: 'The River'
      },
      restrictionType: 'reduce',
      thresholdUnit: 'm3/s',
      thresholdValue: 100
    }

    vi.spyOn(FetchLicenceMonitoringStationDal, 'default').mockResolvedValue(licenceMonitoringStation)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns the page data for the view', async () => {
      const result = await ViewRemoveService(licenceMonitoringStationId)

      expect(result).toEqual({
        backLink: `/system/monitoring-stations/${monitoringStationId}/licence/${licenceId}`,
        licenceConditionTitle: 'Hands off flow threshold',
        licenceRef: '99/999/9999',
        linkedCondition: 'Not linked to a condition',
        monitoringStationId,
        pageTitle: "You're about to remove the tag for this licence",
        station: 'The River at The Monitoring Station',
        threshold: '100m3/s',
        type: 'Reduce',
        Watercourse: 'The Catchment'
      })
    })
  })
})
