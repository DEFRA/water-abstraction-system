/**
 * Orchestrates fetching and presenting the data needed for the send bill run confirmation page
 * @module ViewSendBillRunService
 */

import FetchBillRunAndRegionDal from '../../../dal/bill-runs/fetch-bill-run-and-region.dal.js'
import ViewSendBillRunPresenter from '../../../presenters/bill-runs/view-send-bill-run.presenter.js'

/**
 * Orchestrates fetching and presenting the data needed for the send bill run confirmation page
 *
 * @param {string} id - The UUID of the bill run to send
 *
 * @returns {Promise<object>} an object representing the `pageData` needed by the send bill run template. It contains
 * details of the bill run.
 */
export default async function viewSendBillRunService(id) {
  const billRun = await FetchBillRunAndRegionDal(id)

  const formattedData = ViewSendBillRunPresenter(billRun)

  return {
    activeNavBar: 'bill-runs',
    ...formattedData
  }
}
