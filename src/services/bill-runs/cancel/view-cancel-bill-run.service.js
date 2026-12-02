/**
 * Orchestrates fetching and presenting the data needed for the cancel bill run confirmation page
 * @module ViewCancelBillRunService
 */

import FetchBillRunAndRegionDal from '../../../dal/bill-runs/fetch-bill-run-and-region.dal.js'
import ViewCancelBillRunPresenter from '../../../presenters/bill-runs/view-cancel-bill-run.presenter.js'

/**
 * Orchestrates fetching and presenting the data needed for the cancel bill run confirmation page
 *
 * @param {string} id - The UUID of the bill run to cancel
 *
 * @returns {Promise<object>} an object representing the `pageData` needed by the cancel bill run template. It contains
 * details of the bill run.
 */
export default async function viewCancelBillRunService(id) {
  const billRun = await FetchBillRunAndRegionDal(id)

  const formattedData = ViewCancelBillRunPresenter(billRun)

  return {
    activeNavBar: 'bill-runs',
    ...formattedData
  }
}
