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

    const baseVerificationData = {
      code,
      count: licenceDocumentHeaders.length,
      createdOn: formatLongDate(createdAt),
      licenceHolder: null,
      licenceRef: null,
      link: null,
      verifiedOn: verifiedAt ? formatLongDate(verifiedAt) : null
    }

    // WATER-6010 records an instance when the legacy 'Add licence' journey managed to create a verification but failed
    // to create the verification document record, which is the link to the licence. This meant a situation where the
    // customer reported an issue with their verification, but the business could see no record of one having been sent.
    //
    // To avoid this confusion in future, and in case there are any more we don't know about, we updated the logic to
    // handle this case
    if (licenceDocumentHeaders.length === 0) {
      baseVerificationData.licenceHolder = 'Unknown due to error'

      formattedVerifications.push(baseVerificationData)
      continue
    }

    for (const licenceDocumentHeader of licenceDocumentHeaders) {
      const { id: licenceId, licenceRef, licenceVersions } = licenceDocumentHeader.licence

      const verificationData = {
        ...baseVerificationData,
        licenceHolder: licenceVersions[0].company.name,
        licenceRef,
        link: `/system/licences/${licenceId}/summary`
      }

      formattedVerifications.push(verificationData)
    }
  }

  return formattedVerifications
}
