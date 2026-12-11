// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import StopOrReducePresenter from '../../../../src/presenters/licence-monitoring-stations/setup/stop-or-reduce.presenter.js'

describe('Licence Monitoring Station - Setup - Stop Or Reduce presenter', () => {
  let session

  beforeEach(() => {
    session = {
      id: generateUUID(),
      label: 'MONITORING STATION X',
      monitoringStationId: generateUUID()
    }
  })

  describe('when provided with a session', () => {
    it('correctly presents the data', () => {
      const result = StopOrReducePresenter(session)

      expect(result).toEqual({
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${session.id}/threshold-and-unit`,
          text: 'Back'
        },
        pageTitle: 'Does the licence holder need to stop or reduce at this threshold?',
        pageTitleCaption: session.label,
        reduceAtThreshold: null,
        stopOrReduce: null
      })
    })
  })

  describe('the "stopOrReduce" property', () => {
    describe('when the user has previously selected stop or reduce', () => {
      beforeEach(() => {
        session.stopOrReduce = 'stop'
      })

      it('returns the "stopOrReduce" property populated to re-select the option', () => {
        const result = StopOrReducePresenter(session)

        expect(result.stopOrReduce).toEqual('stop')
      })
    })
  })

  describe('the "reduceAtThreshold" property', () => {
    describe('when the user has previously selected reduce at threshold', () => {
      beforeEach(() => {
        session.reduceAtThreshold = 'yes'
      })

      it('returns the "reduceAtThreshold" property populated to re-select the option', () => {
        const result = StopOrReducePresenter(session)

        expect(result.reduceAtThreshold).toEqual('yes')
      })
    })
  })
})
