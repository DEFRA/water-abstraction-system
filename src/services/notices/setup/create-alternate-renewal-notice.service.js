/**
 * Orchestrates creating a new notice and notifications for renewal invitation emails that failed
 *
 * @module CreateAlternateRenewalNoticeService
 */

import EventModel from 'water-abstraction-engine/models/event.model.js'
import { generateNoticeReferenceCode, timestampForPostgres } from 'water-abstraction-engine/lib/general.lib.js'
import { NoticeTypes } from 'water-abstraction-engine/lib/static-lookups.lib.js'

import CreateNotificationsService from './create-notifications.service.js'
import FetchAlternateRenewalRecipientsDal from '../../../dal/notices/setup/renewal-notice/fetch-alternate-renewal-recipients.dal.js'

/**
 * Orchestrates creating a new notice and notifications for renewal invitation emails that failed
 *
 * @param {object} notice - The email notice to check for failed notifications
 * @param {string[]} licenceRefs - The combined licence references from the failed notifications
 * @param {Date} expiryDate - The expiry date for the licence
 * @param {Date} renewalDate - The renewal date for the licence
 *
 * @returns {Promise<object>} The created alternate notice and notifications
 */
export default async function createAlternateRenewalNoticeService(notice, licenceRefs, expiryDate, renewalDate) {
  const mainNoticeType = _determineMainNoticeType(notice)

  const recipients = await FetchAlternateRenewalRecipientsDal(licenceRefs)
  const alternateNotice = await _notice(notice, recipients, licenceRefs, mainNoticeType)
  const notifications = await _notifications(alternateNotice, recipients, expiryDate, renewalDate, mainNoticeType)

  return { notice: alternateNotice, notifications }
}

/**
 * The alternate notice is of the same type as the main notice, so we work out which NoticeType it is from its subtype
 * @private
 */
function _determineMainNoticeType(notice) {
  const { subtype } = notice

  const mainNoticeType = Object.keys(NoticeTypes).find((noticeType) => {
    return NoticeTypes[noticeType].subType === subtype
  })

  return mainNoticeType
}

async function _notice(notice, recipients, licenceRefs, mainNoticeType) {
  const timestamp = timestampForPostgres()
  const noticeDetails = {
    issuer: notice.issuer,
    licences: licenceRefs,
    metadata: {
      ...notice.metadata,
      error: 0,
      options: { excludedLicences: [] },
      recipients: recipients.length
    },
    overallStatus: 'pending',
    referenceCode: generateNoticeReferenceCode(NoticeTypes[mainNoticeType].prefix),
    status: 'completed',
    statusCounts: { cancelled: 0, error: 0, pending: recipients.length, sent: 0 },
    subtype: notice.subtype,
    triggerNoticeId: notice.id,
    type: 'notification'
  }

  return EventModel.query().insert({ ...noticeDetails, createdAt: timestamp, updatedAt: timestamp })
}

async function _notifications(notice, recipients, expiryDate, renewalDate, mainNoticeType) {
  const { id: noticeId } = notice

  const noticeData = {
    expiryDate,
    journey: 'standard',
    noticeType: mainNoticeType,
    renewalDate
  }

  return CreateNotificationsService(noticeData, recipients, noticeId)
}
