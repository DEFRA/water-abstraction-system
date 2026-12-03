/**
 * Updates a bill runs status to 'sent' and adds the transaction file reference
 * @module UpdateBillRunAsSentDal
 */

import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'
import { timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'

/**
 * Updates a bill runs status to 'sent' and adds the transaction file reference
 *
 * @param {string} billRunId - The UUID for the bill run to patch
 * @param {string} transactionFileReference - The transaction file reference from the charging module
 */
export default async function updateBillRunAsSentDal(billRunId, transactionFileReference) {
  await BillRunModel.query()
    .findById(billRunId)
    .patch({ status: 'sent', transactionFileReference, updatedAt: timestampForPostgres() })
}
