// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'

import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'

// Things we need to stub
import * as SubmitRemoveService from '../../src/services/licence-monitoring-stations/submit-remove.service.js'
import * as ViewRemoveService from '../../src/services/licence-monitoring-stations/view-remove.service.js'

// For running our service
import { init } from '../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

const licenceMonitoringStationId = 'ab4aff2b-cb01-4070-b896-948d80d61f96'

describe('Licence Monitoring Station - Controller', () => {
  let server

  // Create server before running the tests
  beforeAll(async () => {
    server = await init()
  })

  beforeEach(() => {
    // We silence any calls to server.logger made in the plugin to try and keep the test output as clean as possible
    LoggerStub(server.logger)

    // We silence sending a notification to our Errbit instance using Airbrake
    vi.spyOn(server.app.airbrake, 'notify').mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(async () => {
    await server.stop()
  })

  describe('licence-monitoring-stations/{licenceMonitoringStationId}/remove', () => {
    const path = 'remove'

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewRemoveService, 'default').mockResolvedValue({
            pageTitle: "You're about to remove the tag for this licence"
          })
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('about to remove the tag for this licence')
        })
      })
    })

    describe('POST', () => {
      describe('when the request succeeds', () => {
        const monitoringStationId = '8685eadf-15a5-4270-b57e-b9196a23218a'

        beforeEach(() => {
          vi.spyOn(SubmitRemoveService, 'default').mockResolvedValue()
        })

        it('redirects to the view monitoring station page', async () => {
          const response = await server.inject(_postOptions(path, { monitoringStationId }))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/system/monitoring-stations/${monitoringStationId}`)
        })
      })
    })
  })
})

function _getOptions(path) {
  const url = `/licence-monitoring-stations/${licenceMonitoringStationId}/${path}`

  return {
    auth: {
      credentials: { scope: ['manage_gauging_station_licence_links'] },
      strategy: 'session'
    },
    method: 'GET',
    url
  }
}

function _postOptions(path, payload) {
  return postRequestOptions(
    `/licence-monitoring-stations/${licenceMonitoringStationId}/${path}`,
    payload,
    'manage_gauging_station_licence_links'
  )
}
