// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import http2 from 'node:http2'

import LoggerStub from 'water-abstraction-engine/test/stubs/logger.stub.js'
import { postRequestOptions } from 'water-abstraction-engine/test/general.js'

// Things we need to stub
import * as InitiateSessionService from '../../src/services/licence-monitoring-stations/setup/initiate-session.service.js'
import * as SubmitAbstractionPeriodService from '../../src/services/licence-monitoring-stations/setup/submit-abstraction-period.service.js'
import * as SubmitCancelService from '../../src/services/licence-monitoring-stations/setup/submit-cancel.service.js'
import * as SubmitCheckService from '../../src/services/licence-monitoring-stations/setup/submit-check.service.js'
import * as SubmitFullConditionService from '../../src/services/licence-monitoring-stations/setup/submit-full-condition.service.js'
import * as SubmitLicenceNumberService from '../../src/services/licence-monitoring-stations/setup/submit-licence-number.service.js'
import * as SubmitStopOrReduceService from '../../src/services/licence-monitoring-stations/setup/submit-stop-or-reduce.service.js'
import * as SubmitThresholdAndUnitService from '../../src/services/licence-monitoring-stations/setup/submit-threshold-and-unit.service.js'
import * as ViewAbstractionPeriodService from '../../src/services/licence-monitoring-stations/setup/view-abstraction-period.service.js'
import * as ViewCancelService from '../../src/services/licence-monitoring-stations/setup/view-cancel.service.js'
import * as ViewCheckService from '../../src/services/licence-monitoring-stations/setup/view-check.service.js'
import * as ViewFullConditionService from '../../src/services/licence-monitoring-stations/setup/view-full-condition.service.js'
import * as ViewLicenceNumberService from '../../src/services/licence-monitoring-stations/setup/view-licence-number.service.js'
import * as ViewStopOrReduceService from '../../src/services/licence-monitoring-stations/setup/view-stop-or-reduce.service.js'
import * as ViewThresholdAndUnitService from '../../src/services/licence-monitoring-stations/setup/view-threshold-and-unit.service.js'

// For running our service
import { init } from '../../src/server.js'

const { HTTP_STATUS_FOUND, HTTP_STATUS_OK } = http2.constants

const sessionId = 'b0ebf12a-c238-4c48-9526-64513a8df935'

describe('Licence Monitoring Station - Setup - Controller', () => {
  let options
  let pageData
  let postOptions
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

  describe('licence-monitoring-stations/setup', () => {
    describe('POST', () => {
      describe('when a request is valid', () => {
        beforeEach(() => {
          vi.spyOn(InitiateSessionService, 'default').mockResolvedValue('b0ebf12a-c238-4c48-9526-64513a8df935')
          options = postRequestOptions(
            `/licence-monitoring-stations/setup`,
            {
              payload: { monitoringStationId: '3c59382a-df8a-4c1b-827d-f4a2d0d8b4f4' }
            },
            'manage_gauging_station_licence_links'
          )
        })

        it('redirects to the returned page', async () => {
          const response = await server.inject(options)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(
            `/system/licence-monitoring-stations/setup/${sessionId}/threshold-and-unit`
          )
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/abstraction-period', () => {
    const path = 'abstraction-period'

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewAbstractionPeriodService, 'default').mockResolvedValue({
            backLink: {
              href: `/system/licence-monitoring-stations/setup/${sessionId}/full-condition`,
              text: 'Back'
            },
            pageTitle: 'Enter an abstraction period for licence 01/234',
            pageTitleCaption: 'Station Label'
          })
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Enter an abstraction period for licence 01/234')
        })
      })
    })

    describe('POST', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(SubmitAbstractionPeriodService, 'default').mockResolvedValue({
            redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/check`
          })
        })

        it('redirects to the "check" page', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
        })
      })

      describe('and the validation fails', () => {
        beforeEach(() => {
          vi.spyOn(SubmitAbstractionPeriodService, 'default').mockResolvedValue({
            abstractionPeriodEndDay: 'INVALID',
            abstractionPeriodEndMonth: 'INVALID',
            abstractionPeriodStartDay: 'INVALID',
            abstractionPeriodStartMonth: 'INVALID',
            backLink: {
              href: `/system/licence-monitoring-stations/setup/${sessionId}/licence-number`,
              text: 'Back'
            },
            error: {
              'abstraction-period-end': {
                text: 'Enter a real end date'
              },
              'abstraction-period-start': {
                text: 'Enter a real start date'
              },
              errorList: [
                {
                  href: '#abstraction-period-start',
                  text: 'Enter a real start date'
                },
                {
                  href: '#abstraction-period-end',
                  text: 'Enter a real end date'
                }
              ]
            },
            pageTitle: 'Enter an abstraction period for licence 01/234',
            pageTitleCaption: 'Station Label'
          })
        })

        it('returns the page successfully with the error summary banner', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('There is a problem')
          expect(response.payload).toContain('Enter a real start date')
          expect(response.payload).toContain('Enter a real end date')
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/cancel', () => {
    const path = 'cancel'

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewCancelService, 'default').mockResolvedValue({
            backLink: {
              href: `/system/licence-monitoring-stations/setup/${sessionId}/check`,
              text: 'Back'
            },
            licenceRef: '01/234',
            pageTitle: 'You are about to cancel this tag',
            pageTitleCaption: 'Station Label',
            threshold: '100Ml/d',
            type: 'Stop'
          })
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('You are about to cancel this tag')
        })
      })
    })

    describe('POST', () => {
      describe('when the request succeeds', () => {
        const monitoringStationId = 'bdd4aab4-0910-4641-b626-9db943d79df6'

        beforeEach(() => {
          vi.spyOn(SubmitCancelService, 'default').mockResolvedValue({
            redirectUrl: `/system/monitoring-stations/${monitoringStationId}`
          })
        })

        it('redirects to the "monitoring stations" page', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/system/monitoring-stations/${monitoringStationId}`)
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/check', () => {
    const path = 'check'

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewCheckService, 'default').mockResolvedValue({
            pageTitle: 'Check the restriction details'
          })
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Check the restriction details')
        })
      })
    })

    describe('POST', () => {
      describe('when the request succeeds', () => {
        const monitoringStationId = 'bdd4aab4-0910-4641-b626-9db943d79df6'

        beforeEach(() => {
          vi.spyOn(SubmitCheckService, 'default').mockResolvedValue(monitoringStationId)
        })

        it('redirects to the "monitoring stations" page', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(`/system/monitoring-stations/${monitoringStationId}`)
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/full-condition', () => {
    const path = 'full-condition'

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewFullConditionService, 'default').mockResolvedValue({
            backLink: {
              href: `/system/licence-monitoring-stations/setup/${sessionId}/licence-number`,
              text: 'Back'
            },
            pageTitle: 'Select the full condition for licence 01/234',
            pageTitleCaption: 'Station Label'
          })
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Select the full condition for licence 01/234')
        })
      })
    })

    describe('POST', () => {
      describe('when the request succeeds', () => {
        describe('and the user selects an option requiring abstraction period entry', () => {
          beforeEach(() => {
            vi.spyOn(SubmitFullConditionService, 'default').mockResolvedValue({
              redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/abstraction-period`
            })
          })

          it('redirects to the "abstraction-period" page', async () => {
            const response = await server.inject(_postOptions(path, {}))

            expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
            expect(response.headers.location).toEqual(
              `/system/licence-monitoring-stations/setup/${sessionId}/abstraction-period`
            )
          })
        })

        describe('and the user selects an option not requiring abstraction period entry', () => {
          beforeEach(() => {
            vi.spyOn(SubmitFullConditionService, 'default').mockResolvedValue({
              redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/check`
            })
          })

          it('redirects to the "check" page', async () => {
            const response = await server.inject(_postOptions(path, {}))

            expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
            expect(response.headers.location).toEqual(`/system/licence-monitoring-stations/setup/${sessionId}/check`)
          })
        })

        describe('and the validation fails', () => {
          beforeEach(() => {
            vi.spyOn(SubmitFullConditionService, 'default').mockResolvedValue({
              backLink: {
                href: `/system/licence-monitoring-stations/setup/${sessionId}/licence-number`,
                text: 'Back'
              },
              error: {
                condition: { text: 'Select a condition' },
                errorList: [{ href: '#condition', text: 'Select a condition' }]
              },
              pageTitle: 'Select the full condition for licence 01/234',
              pageTitleCaption: 'Station Label'
            })
          })

          it('returns the page successfully with the error summary banner', async () => {
            const response = await server.inject(_postOptions(path, {}))

            expect(response.statusCode).toEqual(HTTP_STATUS_OK)
            expect(response.payload).toContain('Select a condition')
            expect(response.payload).toContain('There is a problem')
          })
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/licence-number', () => {
    const path = 'licence-number'

    beforeEach(() => {
      pageData = {
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${sessionId}/stop-or-reduce`,
          text: 'Back'
        },
        licenceRef: undefined,
        pageTitle: 'Enter the licence number this threshold applies to',
        pageTitleCaption: 'Station Label'
      }
    })

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewLicenceNumberService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Enter the licence number this threshold applies to')
        })
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        postOptions = postRequestOptions(`/licence-monitoring-stations/setup/${sessionId}/licence-number`, {}, [
          'manage_gauging_station_licence_links'
        ])
      })

      describe('when the request succeeds', () => {
        beforeEach(() => {
          pageData = { redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/full-condition` }

          vi.spyOn(SubmitLicenceNumberService, 'default').mockResolvedValue(pageData)
        })

        it('redirects the to the next page', async () => {
          const response = await server.inject(postOptions)

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(
            `/system/licence-monitoring-stations/setup/${sessionId}/full-condition`
          )
        })
      })

      describe('when the request fails validation', () => {
        beforeEach(() => {
          pageData.error = {
            errorList: [
              {
                href: '#licenceRef',
                text: 'Enter a licence number'
              }
            ],
            licenceRef: {
              text: 'Enter a licence number'
            }
          }

          vi.spyOn(SubmitLicenceNumberService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully with the error summary banner', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Enter a licence number')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/stop-or-reduce', () => {
    const path = 'stop-or-reduce'

    beforeEach(() => {
      pageData = {
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${sessionId}/threshold-and-unit`,
          text: 'Back'
        },
        pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
        pageTitleCaption: 'Station Label',
        reduceAtThreshold: null,
        stopOrReduce: null
      }
    })

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewStopOrReduceService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Does the licence holder need to stop or reduce at this threshold?')
        })
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        postOptions = postRequestOptions(`/licence-monitoring-stations/setup/${sessionId}/stop-or-reduce`, {}, [
          'manage_gauging_station_licence_links'
        ])
      })

      describe('when the request succeeds', () => {
        beforeEach(() => {
          pageData = { redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/licence-number` }

          vi.spyOn(SubmitStopOrReduceService, 'default').mockResolvedValue(pageData)
        })

        it('redirects the to the next page', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(
            `/system/licence-monitoring-stations/setup/${sessionId}/licence-number`
          )
        })
      })

      describe('when the request fails validation', () => {
        beforeEach(() => {
          pageData.error = {
            errorList: [
              {
                href: '#stopOrReduce',
                text: 'Select if the licence holder needs to stop or reduce'
              }
            ],
            stopOrReduce: { text: 'Select if the licence holder needs to stop or reduce' }
          }

          vi.spyOn(SubmitStopOrReduceService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully with the error summary banner', async () => {
          const response = await server.inject(_postOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Select if the licence holder needs to stop or reduce')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })

  describe('licence-monitoring-stations/setup/{sessionId}/threshold-and-unit', () => {
    const path = 'threshold-and-unit'

    beforeEach(() => {
      pageData = {
        backLink: {
          href: `/system/monitoring-stations/setup/${sessionId}`,
          text: 'Back'
        },
        pageTitle: 'What is the licence hands-off flow or level threshold?',
        pageTitleCaption: 'Station Label',
        threshold: null
      }
    })

    describe('GET', () => {
      describe('when the request succeeds', () => {
        beforeEach(() => {
          vi.spyOn(ViewThresholdAndUnitService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully', async () => {
          const response = await server.inject(_getOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('What is the licence hands-off flow or level threshold?')
        })
      })
    })

    describe('POST', () => {
      beforeEach(() => {
        postOptions = postRequestOptions(`/licence-monitoring-stations/setup/${sessionId}/threshold-and-unit`, {}, [
          'manage_gauging_station_licence_links'
        ])
      })

      describe('when the request succeeds', () => {
        beforeEach(() => {
          pageData = { redirectUrl: `/system/licence-monitoring-stations/setup/${sessionId}/stop-or-reduce` }

          vi.spyOn(SubmitThresholdAndUnitService, 'default').mockResolvedValue(pageData)
        })

        it('redirects to the "stop-or-reduce" page', async () => {
          const response = await server.inject(_postOptions(path, {}))

          expect(response.statusCode).toEqual(HTTP_STATUS_FOUND)
          expect(response.headers.location).toEqual(
            `/system/licence-monitoring-stations/setup/${sessionId}/stop-or-reduce`
          )
        })
      })

      describe('when the request fails validation', () => {
        beforeEach(() => {
          pageData.error = {
            errorList: [
              {
                href: '#unit',
                text: 'Select which units to use'
              }
            ],
            unit: {
              text: 'Select which units to use'
            }
          }

          vi.spyOn(SubmitThresholdAndUnitService, 'default').mockResolvedValue(pageData)
        })

        it('returns the page successfully with the error summary banner', async () => {
          const response = await server.inject(_postOptions(path))

          expect(response.statusCode).toEqual(HTTP_STATUS_OK)
          expect(response.payload).toContain('Select which units to use')
          expect(response.payload).toContain('There is a problem')
        })
      })
    })
  })
})

function _getOptions(path) {
  const url = `/licence-monitoring-stations/setup/${sessionId}/${path}`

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
    `/licence-monitoring-stations/setup/${sessionId}/${path}`,
    payload,
    'manage_gauging_station_licence_links'
  )
}
