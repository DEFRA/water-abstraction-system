// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchBillRunDal from '../../../../src/dal/bill-runs/review/fetch-bill-run.dal.js'
import * as GenerateTwoPartTariffBillRunService from '../../../../src/services/bill-runs/generate-two-part-tariff-bill-run.service.js'
import * as UpdateStatusDal from '../../../../src/dal/bill-runs/update-status.dal.js'

// Thing under test
import ProcessBillRunPostRemoveService from '../../../../src/services/bill-runs/review/process-bill-run-post-remove.service.js'

describe('Bill Runs - Review - Process Bill Run Post Remove service', () => {
  const billRunId = generateUUID()

  let billRun
  let fetchBillRunDalStub
  let updateStatusDalStub

  beforeEach(() => {
    fetchBillRunDalStub = vi.spyOn(FetchBillRunDal, 'default')
    updateStatusDalStub = vi.spyOn(UpdateStatusDal, 'default').mockResolvedValue()

    vi.spyOn(GenerateTwoPartTariffBillRunService, 'default').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    describe('and the bill run being processed is an annual two-part tariff', () => {
      beforeEach(() => {
        billRun = { batchType: 'two_part_tariff', id: billRunId }
      })

      describe('and all licences for review have been removed (it is now empty)', () => {
        beforeEach(() => {
          billRun.reviewLicences = []

          fetchBillRunDalStub.mockResolvedValue(billRun)
        })

        it('sets the status of the bill run to "empty" and returns "true"', async () => {
          const result = await ProcessBillRunPostRemoveService(billRunId)

          expect(result).toBe(true)

          // Check we set the bill run status
          expect(updateStatusDalStub).toHaveBeenCalledOnce()
          expect(updateStatusDalStub).toHaveBeenCalledWith(billRunId, 'empty')
        })

        it('does not trigger the generate two-part tariff bill run process', async () => {
          await ProcessBillRunPostRemoveService(billRunId)

          expect(GenerateTwoPartTariffBillRunService.default).not.toHaveBeenCalled()
        })
      })

      describe('and there are still licences to be reviewed', () => {
        beforeEach(() => {
          billRun.reviewLicences = [{ id: generateUUID() }]

          fetchBillRunDalStub.mockResolvedValue(billRun)
        })

        it('does not change the bill run status and returns "false"', async () => {
          const result = await ProcessBillRunPostRemoveService(billRunId)

          expect(result).toBe(false)

          // Check we not change the bill run status
          expect(updateStatusDalStub).not.toHaveBeenCalled()
        })

        it('does not trigger the generate two-part tariff bill run process', async () => {
          await ProcessBillRunPostRemoveService(billRunId)

          expect(GenerateTwoPartTariffBillRunService.default).not.toHaveBeenCalled()
        })
      })
    })

    describe('and the bill run being processed is a supplementary two-part tariff', () => {
      beforeEach(() => {
        billRun = { batchType: 'two_part_supplementary', id: billRunId }
      })

      describe('and all licences for review have been removed (it is now empty)', () => {
        beforeEach(() => {
          billRun.reviewLicences = []

          fetchBillRunDalStub.mockResolvedValue(billRun)
        })

        it('triggers the generate two-part tariff bill run process and returns "true"', async () => {
          const result = await ProcessBillRunPostRemoveService(billRunId)

          expect(result).toBe(true)

          expect(GenerateTwoPartTariffBillRunService.default).toHaveBeenCalled()
        })

        it('does change the status of the bill run to "empty"', async () => {
          await ProcessBillRunPostRemoveService(billRunId)

          expect(updateStatusDalStub).not.toHaveBeenCalled()
        })
      })

      describe('and there are still licences to be reviewed', () => {
        beforeEach(() => {
          billRun.reviewLicences = [{ id: generateUUID() }]

          fetchBillRunDalStub.mockResolvedValue(billRun)
        })

        it('does not trigger the generate two-part tariff bill run process and returns "false"', async () => {
          const result = await ProcessBillRunPostRemoveService(billRunId)

          expect(result).toBe(false)

          expect(GenerateTwoPartTariffBillRunService.default).not.toHaveBeenCalled()
        })

        it('does change the status of the bill run', async () => {
          await ProcessBillRunPostRemoveService(billRunId)

          expect(updateStatusDalStub).not.toHaveBeenCalled()
        })
      })
    })
  })
})
