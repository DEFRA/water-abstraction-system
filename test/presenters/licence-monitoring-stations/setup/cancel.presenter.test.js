// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import CancelPresenter from '../../../../src/presenters/licence-monitoring-stations/setup/cancel.presenter.js'

describe('Licence Monitoring Stations - Setup - Cancel Presenter', () => {
  let session

  beforeEach(() => {
    session = {
      id: 'b9593e3f-865e-4594-a686-2be8910a876b',
      label: 'LABEL',
      licenceRef: 'LICENCE_REF',
      monitoringStationId: 'f022a9d9-63b2-4a1c-b15e-171982832152',
      reduceAtThreshold: null,
      stopOrReduce: 'stop',
      threshold: 100,
      unit: 'Ml/d'
    }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = CancelPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/check',
          text: 'Back'
        },
        licenceRef: 'LICENCE_REF',
        pageTitle: 'You are about to cancel this tag',
        pageTitleCaption: 'LABEL',
        threshold: '100Ml/d',
        type: 'Stop'
      })
    })
  })

  describe('the "type" property', () => {
    describe('when the licence holder must stop at the threshold', () => {
      it('returns "Stop"', () => {
        const result = CancelPresenter(session)

        expect(result.type).toEqual('Stop')
      })
    })

    describe('when the licence holder must reduce at the threshold', () => {
      beforeEach(() => {
        session.stopOrReduce = 'reduce'
      })

      describe('without a maximum volume limit', () => {
        beforeEach(() => {
          session.reduceAtThreshold = 'no'
        })

        it('returns "Reduce"', () => {
          const result = CancelPresenter(session)

          expect(result.type).toEqual('Reduce')
        })
      })

      describe('with a maximum volume limit', () => {
        beforeEach(() => {
          session.reduceAtThreshold = 'yes'
        })

        it('returns "Reduce with a maximum volume limit"', () => {
          const result = CancelPresenter(session)

          expect(result.type).toEqual('Reduce with a maximum volume limit')
        })
      })
    })
  })
})
