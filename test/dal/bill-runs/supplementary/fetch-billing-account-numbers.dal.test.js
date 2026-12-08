// Test framework
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import BillingAccountHelper from 'water-abstraction-engine/test/helpers/billing-account.helper.js'

// Thing under test
import FetchBillingAccountNumbersDal from '../../../../src/dal/bill-runs/supplementary/fetch-billing-account-numbers.dal.js'

describe('Bill Runs - Supplementary - Fetch Billing Account Numbers dal', () => {
  let billingAccounts

  beforeEach(async () => {
    // We create three billing accounts but we will only be fetching the first two
    billingAccounts = await Promise.all([
      BillingAccountHelper.add(),
      BillingAccountHelper.add(),
      BillingAccountHelper.add()
    ])
  })

  afterEach(async () => {
    for (const billingAccount of billingAccounts) {
      await billingAccount.$query().delete()
    }
  })

  describe('when called with billing account IDs', () => {
    it('returns the ID and account number of the matching billing accounts', async () => {
      const result = await FetchBillingAccountNumbersDal([billingAccounts[0].id, billingAccounts[1].id])

      expect(result).toHaveLength(2)
      expect(result).toEqual(
        expect.arrayContaining([
          { accountNumber: billingAccounts[0].accountNumber, id: billingAccounts[0].id },
          { accountNumber: billingAccounts[1].accountNumber, id: billingAccounts[1].id }
        ])
      )
    })
  })
})
