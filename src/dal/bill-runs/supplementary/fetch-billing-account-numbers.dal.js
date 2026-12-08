/**
 * Fetches the account numbers for the billing account IDs provided
 * @module FetchBillingAccountNumbersDal
 */

import BillingAccountModel from 'water-abstraction-engine/models/billing-account.model.js'

/**
 * Fetches the account numbers for the billing account IDs provided
 *
 * @param {string[]} uniqueBillingAccountIds - UUIDs of the billing accounts to check
 *
 * @returns {Promise<module:BillingAccountModel[]>} The matching billing accounts
 */
export default async function fetchBillingAccountNumbersDal(uniqueBillingAccountIds) {
  return BillingAccountModel.query()
    .select('id', 'accountNumber')
    .findByIds([...uniqueBillingAccountIds])
}
