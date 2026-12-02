// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'

// Thing under test
import UpdateBillRunDal from '../../../../src/dal/bill-runs/send/update-bill-run.dal.js'

describe('Bill Runs - Send - Update Bill Run dal', () => {
  let billRun

  beforeEach(async () => {
    billRun = await BillRunHelper.add({ status: 'sending' })
  })

  afterEach(async () => {
    await billRun.$query().delete()
  })

  describe('when called', () => {
    it('sets the status to "sent", saves the transaction file reference and updates the timestamp', async () => {
      await UpdateBillRunDal(billRun.id, 'nalwi50031')

      const result = await billRun.$query()

      expect(result.status).toEqual('sent')
      expect(result.transactionFileReference).toEqual('nalwi50031')
      expect(result.updatedAt).not.toEqual(billRun.updatedAt)
    })
  })
})
