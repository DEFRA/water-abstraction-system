/**
 * Orchestrates fetching and presenting the data for the '/bill-runs/review/{id}' page
 * @module ViewReviewService
 */

import PaginatorPresenter from 'water-abstraction-engine/presenters/paginator.presenter.js'
import { readFlashNotification } from 'water-abstraction-engine/lib/general.lib.js'
import { processSavedFilters } from 'water-abstraction-engine/lib/submit-page.lib.js'

import FetchBillRunLicencesDal from '../../../dal/bill-runs/review/fetch-bill-run-licences.dal.js'
import ReviewPresenter from '../../../presenters/bill-runs/review/review.presenter.js'

/**
 * Orchestrates fetching and presenting the data for the '/bill-runs/review/{id}' page
 *
 * @param {string} id - The UUID for the bill run to review
 * @param {object} yar - The Hapi `request.yar` session manager passed on by the controller
 * @param {string} page - The current page for the pagination service
 *
 * @returns {Promise<object>} The data formatted for the view template
 */
export default async function viewReviewService(id, yar, page) {
  const filterKey = `review-${id}`
  const filters = _filters(yar, filterKey)

  const { billRun, licences } = await FetchBillRunLicencesDal(id, filters, page)

  const notification = readFlashNotification(yar)

  const pageData = ReviewPresenter(billRun, licences.results)

  const pagination = PaginatorPresenter(
    licences.total,
    page,
    `/system/bill-runs/review/${id}`,
    licences.results.length,
    'licences'
  )

  return {
    activeNavBar: 'bill-runs',
    filters,
    notification,
    ...pageData,
    pagination
  }
}

function _filters(yar, filterKey) {
  const savedFilters = processSavedFilters(yar, filterKey)

  return {
    issues: [],
    licenceHolderNumber: null,
    licenceStatus: null,
    progress: [],
    ...savedFilters
  }
}
