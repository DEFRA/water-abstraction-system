// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Thing under test
import CheckPresenter from '../../../../src/presenters/licence-monitoring-stations/setup/check.presenter.js'

describe('Licence Monitoring Station - Setup - Check Presenter', () => {
  let session

  beforeEach(() => {
    session = {
      abstractionPeriodEndDay: 31,
      abstractionPeriodEndMonth: 12,
      abstractionPeriodStartDay: 1,
      abstractionPeriodStartMonth: 1,
      checkPageVisited: true,
      conditionDisplayText: 'CONDITION_DISPLAY_TEXT',
      conditionId: '3bc24c6d-7998-40e1-8d01-8d6e093e9297',
      id: 'b9593e3f-865e-4594-a686-2be8910a876b',
      label: 'LABEL',
      licenceId: '1f172f20-75c1-484c-9697-5b0c7237d97a',
      licenceRef: 'LICENCE_REF',
      monitoringStationId: 'f022a9d9-63b2-4a1c-b15e-171982832152',
      reduceAtThreshold: null,
      stopOrReduce: 'stop',
      threshold: 100,
      unit: 'Ml/d'
    }
  })

  describe('when called', () => {
    it('returns page data for the view with default session data', () => {
      const result = CheckPresenter(session)

      expect(result).toMatchObject({
        abstractionPeriod: '1 January to 31 December',
        abstractionPeriodManuallyEntered: false,
        condition: 'CONDITION_DISPLAY_TEXT',
        licenceRef: 'LICENCE_REF',
        pageTitle: 'Check the restriction details',
        pageTitleCaption: 'LABEL',
        threshold: '100Ml/d',
        type: 'Stop'
      })
    })

    it('returns correct change links', () => {
      const result = CheckPresenter(session)

      expect(result.links).toEqual({
        abstractionPeriod:
          '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/abstraction-period',
        cancel: '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/cancel',
        licenceCondition:
          '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/full-condition',
        licenceNumber: '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/licence-number',
        threshold: '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/threshold-and-unit',
        type: '/system/licence-monitoring-stations/setup/b9593e3f-865e-4594-a686-2be8910a876b/stop-or-reduce'
      })
    })

    describe('when "conditionId" is "no_condition"', () => {
      beforeEach(() => {
        session.conditionId = 'no_condition'
      })

      it('correctly sets "abstractionPeriodManuallyEntered" to "true"', () => {
        const result = CheckPresenter(session)

        expect(result.abstractionPeriodManuallyEntered).toBe(true)
      })
    })

    describe('when "conditionId" is not "no_condition"', () => {
      beforeEach(() => {
        session.conditionId = 'some_other_condition_id'
      })

      it('correctly sets "abstractionPeriodManuallyEntered" to "false"', () => {
        const result = CheckPresenter(session)

        expect(result.abstractionPeriodManuallyEntered).toBe(false)
      })
    })

    describe('when determining the type', () => {
      describe('and "stopOrReduce" is "stop"', () => {
        beforeEach(() => {
          session.stopOrReduce = 'stop'
        })

        it('correctly sets "type" as "Stop"', () => {
          const result = CheckPresenter(session)

          expect(result.type).toEqual('Stop')
        })
      })

      describe('and "stopOrReduce" is "reduce"', () => {
        beforeEach(() => {
          session.stopOrReduce = 'reduce'
        })

        describe('and "reduceAtThreshold" is "yes"', () => {
          beforeEach(() => {
            session.reduceAtThreshold = 'yes'
          })

          it('correctly sets "type" as "Reduce with a maximum volume limit"', () => {
            const result = CheckPresenter(session)

            expect(result.type).toEqual('Reduce with a maximum volume limit')
          })
        })

        describe('and "reduceAtThreshold" is "no"', () => {
          beforeEach(() => {
            session.reduceAtThreshold = 'no'
          })

          it('correctly sets "type" as "Reduce"', () => {
            const result = CheckPresenter(session)

            expect(result.type).toEqual('Reduce')
          })
        })
      })
    })
  })
})
