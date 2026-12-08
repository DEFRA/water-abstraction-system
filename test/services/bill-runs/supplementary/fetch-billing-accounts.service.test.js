// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import BillingAccountModel from 'water-abstraction-engine/models/billing-account.model.js'
import { generateAccountNumber, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as FetchBillingAccountNumbersDal from '../../../../src/dal/bill-runs/supplementary/fetch-billing-account-numbers.dal.js'

// Thing under test
import FetchBillingAccountsService from '../../../../src/services/bill-runs/supplementary/fetch-billing-accounts.service.js'

describe('Fetch Billing Accounts service', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when the service is called with an array of charge version', () => {
    let billingAccounts
    let fetchBillingAccountNumbersDalStub

    beforeEach(() => {
      billingAccounts = [
        { accountNumber: generateAccountNumber(), id: generateUUID() },
        { accountNumber: generateAccountNumber(), id: generateUUID() }
      ]

      // The DAL returns BillingAccountModel instances, which the service converts to plain objects
      fetchBillingAccountNumbersDalStub = vi.spyOn(FetchBillingAccountNumbersDal, 'default').mockResolvedValue(
        billingAccounts.map((billingAccount) => {
          return BillingAccountModel.fromJson(billingAccount)
        })
      )
    })

    it('fetches the billing accounts that the charge versions link to', async () => {
      const result = await FetchBillingAccountsService([
        { billingAccountId: billingAccounts[0].id },
        { billingAccountId: billingAccounts[1].id }
      ])

      expect(fetchBillingAccountNumbersDalStub).toHaveBeenCalledWith([billingAccounts[0].id, billingAccounts[1].id])
      expect(result).toEqual(billingAccounts)
    })
  })
})
