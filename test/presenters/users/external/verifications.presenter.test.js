// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { formatLongDate } from 'water-abstraction-engine/presenters/base.presenter.js'
import { yesterday } from 'water-abstraction-engine/test/general.js'
import { today } from 'water-abstraction-engine/lib/general.lib.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'
import UsersFixture from '../../../support/fixtures/users.fixture.js'

// Thing under test
import VerificationsPresenter from '../../../../src/presenters/users/external/verifications.presenter.js'

describe('Users - External - Verifications Presenter', () => {
  let back
  let user
  let verifications
  let viewingUserScope

  beforeEach(() => {
    back = 'users'
    verifications = _verifications()
    user = UsersFixture.external()
    viewingUserScope = ['manage_accounts']
  })

  it('correctly presents the data', () => {
    const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

    expect(result).toEqual({
      activeNavBar: 'users',
      backLink: {
        href: '/system/users',
        text: 'Go back to users'
      },
      backQueryString: '?back=users',
      pageTitle: 'Verifications',
      pageTitleCaption: user.username,
      verifications: [
        {
          code: verifications[0].verificationCode,
          count: 2,
          createdOn: formatLongDate(verifications[0].createdAt),
          licenceHolder: verifications[0].licenceDocumentHeaders[0].licence.licenceVersions[0].company.name,
          licenceRef: verifications[0].licenceDocumentHeaders[0].licence.licenceRef,
          link: `/system/licences/${verifications[0].licenceDocumentHeaders[0].licence.id}/summary`,
          verifiedOn: null
        },
        {
          code: verifications[0].verificationCode,
          count: 2,
          createdOn: formatLongDate(verifications[0].createdAt),
          licenceHolder: verifications[0].licenceDocumentHeaders[1].licence.licenceVersions[0].company.name,
          licenceRef: verifications[0].licenceDocumentHeaders[1].licence.licenceRef,
          link: `/system/licences/${verifications[0].licenceDocumentHeaders[1].licence.id}/summary`,
          verifiedOn: null
        },
        {
          code: verifications[1].verificationCode,
          count: 1,
          createdOn: formatLongDate(verifications[1].createdAt),
          licenceHolder: verifications[1].licenceDocumentHeaders[0].licence.licenceVersions[0].company.name,
          licenceRef: verifications[1].licenceDocumentHeaders[0].licence.licenceRef,
          link: `/system/licences/${verifications[1].licenceDocumentHeaders[0].licence.id}/summary`,
          verifiedOn: formatLongDate(today())
        },
        {
          code: verifications[2].verificationCode,
          count: 0,
          createdOn: formatLongDate(verifications[2].createdAt),
          licenceHolder: 'Unknown due to error',
          licenceRef: null,
          link: null,
          verifiedOn: null
        }
      ]
    })
  })

  describe('the "verifications" property', () => {
    describe('the "count" property', () => {
      describe('when the verification was for multiple licences', () => {
        it('returns the correct count of "verifications" with that code', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[0].count).toEqual(2)
          expect(result.verifications[1].count).toEqual(2)
        })
      })

      describe('when the verification was for a single licence', () => {
        it('returns a count of "1" for that code', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[2].count).toEqual(1)
        })
      })

      describe('when the verification errored (a VerificationDocument was not created)', () => {
        it('returns a count of "0" for that code', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[3].count).toEqual(0)
        })
      })
    })

    describe('the "licenceHolder" property', () => {
      describe('when the verification was created successfully (a VerificationDocument was created)', () => {
        it('returns the licence holder name', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[0].licenceHolder).toEqual(
            verifications[0].licenceDocumentHeaders[0].licence.licenceVersions[0].company.name
          )
          expect(result.verifications[1].licenceHolder).toEqual(
            verifications[0].licenceDocumentHeaders[1].licence.licenceVersions[0].company.name
          )
          expect(result.verifications[2].licenceHolder).toEqual(
            verifications[1].licenceDocumentHeaders[0].licence.licenceVersions[0].company.name
          )
        })
      })

      describe('when the verification errored (a VerificationDocument was not created)', () => {
        it('returns "Unknown due to error" for the licence holder', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[3].licenceHolder).toEqual('Unknown due to error')
        })
      })
    })

    describe('the "licenceRef" property', () => {
      describe('when the verification was created successfully (a VerificationDocument was created)', () => {
        it('returns the licence reference', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[0].licenceRef).toEqual(
            verifications[0].licenceDocumentHeaders[0].licence.licenceRef
          )
          expect(result.verifications[1].licenceRef).toEqual(
            verifications[0].licenceDocumentHeaders[1].licence.licenceRef
          )
          expect(result.verifications[2].licenceRef).toEqual(
            verifications[1].licenceDocumentHeaders[0].licence.licenceRef
          )
        })
      })

      describe('when the verification errored (a VerificationDocument was not created)', () => {
        it('returns null for the licence reference', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[3].licenceRef).toBeNull()
        })
      })
    })

    describe('the "link" property', () => {
      describe('when the verification was created successfully (a VerificationDocument was created)', () => {
        it('returns the link to the licence', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[0].link).toEqual(
            `/system/licences/${verifications[0].licenceDocumentHeaders[0].licence.id}/summary`
          )
          expect(result.verifications[1].link).toEqual(
            `/system/licences/${verifications[0].licenceDocumentHeaders[1].licence.id}/summary`
          )
          expect(result.verifications[2].link).toEqual(
            `/system/licences/${verifications[1].licenceDocumentHeaders[0].licence.id}/summary`
          )
        })
      })

      describe('when the verification errored (a VerificationDocument was not created)', () => {
        it('returns null for the link to the licence', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[3].link).toBeNull()
        })
      })
    })

    describe('the "verifiedOn" property', () => {
      describe('when the verification has a "verifiedAt" value', () => {
        it('returns the formatted "verifiedAt" date', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[2].verifiedOn).toEqual(formatLongDate(today()))
        })
      })

      describe('when the verification does not have a "verifiedAt" value', () => {
        it('returns null', () => {
          const result = VerificationsPresenter(user, verifications, viewingUserScope, back)

          expect(result.verifications[0].verifiedOn).toBeNull()
          expect(result.verifications[1].verifiedOn).toBeNull()
          expect(result.verifications[3].verifiedOn).toBeNull()
        })
      })
    })
  })
})

function _verifications() {
  return [
    {
      createdAt: yesterday(),
      id: generateUUID(),
      licenceDocumentHeaders: [
        {
          id: generateUUID(),
          licence: {
            id: generateUUID(),
            licenceRef: 'FE/TC/H/US/ER/01',
            licenceVersions: [
              {
                company: {
                  name: 'Current Holder multi'
                },
                id: generateUUID()
              }
            ]
          },
          licenceRef: 'FE/TC/H/US/ER/01'
        },
        {
          id: generateUUID(),
          licence: {
            id: generateUUID(),
            licenceRef: 'FE/TC/H/US/ER/03',
            licenceVersions: [
              {
                company: {
                  name: 'Current Holder multi'
                },
                id: generateUUID()
              }
            ]
          },
          licenceRef: 'FE/TC/H/US/ER/03'
        }
      ],
      verificationCode: 'c7SgB',
      verifiedAt: null
    },
    {
      createdAt: yesterday(),
      id: generateUUID(),
      licenceDocumentHeaders: [
        {
          id: generateUUID(),
          licence: {
            id: generateUUID(),
            licenceRef: 'FE/TC/H/US/ER/02',
            licenceVersions: [
              {
                company: {
                  name: 'Current Holder single'
                },
                id: generateUUID()
              }
            ]
          },
          licenceRef: 'FE/TC/H/US/ER/02'
        }
      ],
      verificationCode: 'Qz4aK',
      verifiedAt: today()
    },
    {
      createdAt: yesterday(),
      id: generateUUID(),
      licenceDocumentHeaders: [],
      verificationCode: 'Uj7bR',
      verifiedAt: null
    }
  ]
}
