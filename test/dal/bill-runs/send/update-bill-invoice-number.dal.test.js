// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillHelper from 'water-abstraction-engine/test/helpers/bill.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import UpdateBillInvoiceNumberDal from '../../../../src/dal/bill-runs/send/update-bill-invoice-number.dal.js'

describe('Bill Runs - Send - Update Bill Invoice Number dal', () => {
  let bill

  beforeEach(async () => {
    bill = await BillHelper.add({ externalId: generateUUID(), invoiceNumber: null })
  })

  afterEach(async () => {
    await bill.$query().delete()
  })

  describe('when called', () => {
    it('saves the invoice number and updates the timestamp of the matching bill', async () => {
      await UpdateBillInvoiceNumberDal(bill.externalId, 'WAI1000429')

      const result = await bill.$query()

      expect(result.invoiceNumber).toEqual('WAI1000429')
      expect(result.updatedAt).not.toEqual(bill.updatedAt)
    })
  })
})
