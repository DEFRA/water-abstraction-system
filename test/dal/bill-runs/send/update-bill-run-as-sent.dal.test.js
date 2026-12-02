// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'

// Thing under test
import UpdateBillRunAsSentDal from '../../../../src/dal/bill-runs/send/update-bill-run-as-sent.dal.js'

describe('Bill Runs - Send - Update Bill Run As Sent dal', () => {
  let billRun
  let today

  beforeEach(async () => {
    billRun = await BillRunHelper.add({ status: 'sending' })

    today = new Date('2026-11-17')

    vi.useFakeTimers({ now: today, toFake: ['Date'] })
  })

  afterEach(async () => {
    vi.useRealTimers()

    await billRun.$query().delete()
  })

  describe('when called', () => {
    it('sets the status to "sent", saves the transaction file reference and updates the timestamp', async () => {
      await UpdateBillRunAsSentDal(billRun.id, 'nalwi50031')

      const result = await billRun.$query()

      expect(result.status).toEqual('sent')
      expect(result.transactionFileReference).toEqual('nalwi50031')
      expect(result.updatedAt).toEqual(today)
    })
  })
})
