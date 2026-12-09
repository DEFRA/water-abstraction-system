/**
 * Formats data for external users on the `/users/external/{id}/verifications` page
 * @module VerificationsPresenter
 */

import { formatLongDate } from 'water-abstraction-engine/presenters/base.presenter.js'

import { sourceNavigation } from '../base-users.presenter.js'

/**
 * Formats data for external users on the `/users/external/{id}/verifications` page
 *
 * @param {module:UserModel} user - The user and associated details
 * @param {module:UserVerificationModel[]} verifications - All verifications linked to the user
 * @param {string[]} viewingUserScope - The 'scope' taken off the `request.auth` object passed to the
 * `ViewVerificationsService`
 * @param {string} back - The 'back' query parameter, used to indicate what back link should be shown on the page
 *
 * @returns {object} The data formatted for the view template
 */
export default function verificationsPresenter(user, verifications, viewingUserScope, back) {
  const { username } = user

  const canManageAccounts = viewingUserScope.includes('manage_accounts')
  const sourceNavigationDetails = sourceNavigation(back, canManageAccounts)

  return {
    activeNavBar: sourceNavigationDetails.activeNavBar,
    backLink: sourceNavigationDetails.backLink,
    backQueryString: sourceNavigationDetails.backQueryString,
    pageTitle: 'Verifications',
    pageTitleCaption: username,
    verifications: _verifications(verifications)
  }
}

function _verifications(verifications) {
  const formattedVerifications = []

  for (const verification of verifications) {
    const { verificationCode: code, createdAt, licenceDocumentHeaders, verifiedAt } = verification

    // The legacy 'Add licence' journey can create a verification without its VerificationDocument (WATER-6010), so
    // show it rather than hide it
    if (licenceDocumentHeaders.length === 0) {
      formattedVerifications.push({
        code,
        count: licenceDocumentHeaders.length,
        createdOn: formatLongDate(createdAt),
        licenceHolder: 'Unknown due to error',
        licenceRef: null,
        link: null,
        verifiedOn: verifiedAt ? formatLongDate(verifiedAt) : null
      })

      continue
    }

    for (const licenceDocumentHeader of licenceDocumentHeaders) {
      const { id: licenceId, licenceRef, licenceVersions } = licenceDocumentHeader.licence

      formattedVerifications.push({
        code,
        count: licenceDocumentHeaders.length,
        createdOn: formatLongDate(createdAt),
        licenceHolder: licenceVersions[0].company.name,
        licenceRef,
        link: `/system/licences/${licenceId}/summary`,
        verifiedOn: verifiedAt ? formatLongDate(verifiedAt) : null
      })
    }
  }

  return formattedVerifications
}
