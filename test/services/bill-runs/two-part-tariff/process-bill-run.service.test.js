// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Things we need to stub
import GlobalNotifierStub from 'water-abstraction-engine/test/stubs/global-notifier.stub.js'
import * as ErrorBillRunDal from '../../../../src/dal/bill-runs/error-bill-run.dal.js'
import * as MatchAndAllocateService from '../../../../src/services/bill-runs/match/match-and-allocate.service.js'
import * as UpdateStatusDal from '../../../../src/dal/bill-runs/update-status.dal.js'

// Thing under test
import ProcessBillRunService from '../../../../src/services/bill-runs/two-part-tariff/process-bill-run.service.js'

describe('Bill Runs - Two Part Tariff - Process Bill Run service', () => {
  const billingPeriods = [{ endDate: new Date('2023-03-31'), startDate: new Date('2022-04-01') }]
  const billRun = { id: '410c84a5-39d3-441a-97ca-6104e14d00a2' }

  let notifierStub
  let updateStatusDalStub

  beforeEach(async () => {
    updateStatusDalStub = vi.spyOn(UpdateStatusDal, 'default').mockResolvedValue()

    // The service depends on GlobalNotifier to have been set. This happens in the GlobalNotifierPlugin
    // when the app starts up and the plugin is registered. As we're not creating an instance of Hapi server in this
    // test we recreate the condition by setting it directly with our own stub
    notifierStub = GlobalNotifierStub()
    globalThis.GlobalNotifier = notifierStub
    vi.spyOn(ErrorBillRunDal, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    delete globalThis.GlobalNotifier
  })

  describe('when the service is called', () => {
    describe('and there are no licences to be billed', () => {
      beforeEach(() => {
        vi.spyOn(MatchAndAllocateService, 'default').mockResolvedValue(false)
      })

      it('sets the bill run status first to "processing" and then to "empty"', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        expect(updateStatusDalStub).toHaveBeenCalledTimes(2)
        expect(updateStatusDalStub).toHaveBeenNthCalledWith(1, billRun.id, 'processing')
        expect(updateStatusDalStub).toHaveBeenNthCalledWith(2, billRun.id, 'empty')
      })

      it('logs the time taken', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        const args = notifierStub.omg.mock.calls[0]

        expect(args[0]).toEqual('Process bill run complete')
        expect(args[1].timeTakenMs).toBeDefined()
        expect(args[1].billRunId).toEqual(billRun.id)
        expect(args[1].type).toEqual('two_part_tariff')
      })
    })

    describe('and licences are matched and allocated', () => {
      beforeEach(() => {
        vi.spyOn(MatchAndAllocateService, 'default').mockResolvedValue(true)
      })

      it('sets the bill run status first to "processing" and then to "review"', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        expect(updateStatusDalStub).toHaveBeenCalledTimes(2)
        expect(updateStatusDalStub).toHaveBeenNthCalledWith(1, billRun.id, 'processing')
        expect(updateStatusDalStub).toHaveBeenNthCalledWith(2, billRun.id, 'review')
      })

      it('logs the time taken', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        const args = notifierStub.omg.mock.calls[0]

        expect(args[0]).toEqual('Process bill run complete')
        expect(args[1].timeTakenMs).toBeDefined()
        expect(args[1].billRunId).toEqual(billRun.id)
        expect(args[1].type).toEqual('two_part_tariff')
      })
    })
  })

  describe('when the service errors', () => {
    describe('because matching and allocating fails', () => {
      beforeEach(() => {
        vi.spyOn(MatchAndAllocateService, 'default').mockRejectedValue(
          Object.assign(new Error(), { name: 'MatchAndAllocateService has gone pop' })
        )
      })

      it('calls ErrorBillRunDal', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        expect(ErrorBillRunDal.default).toHaveBeenCalled()
      })

      it('logs the error', async () => {
        await ProcessBillRunService(billRun, billingPeriods)

        const args = notifierStub.omfg.mock.calls[0]

        expect(args[0]).toEqual('Process bill run failed')
        expect(args[1].billRun.id).toEqual(billRun.id)
        expect(args[2]).toBeInstanceOf(Error)
        expect(args[2].name).toEqual('MatchAndAllocateService has gone pop')
      })
    })
  })
})
