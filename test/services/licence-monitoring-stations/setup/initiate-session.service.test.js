// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModel from 'water-abstraction-engine/models/session.model.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchMonitoringStationDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-monitoring-station.dal.js'

// Thing under test
import InitiateSessionService from '../../../../src/services/licence-monitoring-stations/setup/initiate-session.service.js'

describe('Licence Monitoring Stations - Setup - Initiate Session service', () => {
  let monitoringStation
  let monitoringStationId

  beforeEach(() => {
    monitoringStationId = generateUUID()
    monitoringStation = { label: 'Wellingborough' }

    vi.spyOn(FetchMonitoringStationDal, 'default').mockResolvedValue(monitoringStation)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('creates a new session record containing details of the monitoring station', async () => {
      const sessionId = await InitiateSessionService(monitoringStationId)

      const matchingSession = await SessionModel.query().findById(sessionId)

      expect(matchingSession.data).toEqual({
        label: monitoringStation.label,
        monitoringStationId
      })
    })
  })
})
