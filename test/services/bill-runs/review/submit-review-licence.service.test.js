// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import BillRunsReviewFixture from '../../../support/fixtures/bill-runs-review.fixture.js'

// Things we need to stub
import * as UpdateReviewLicenceDal from '../../../../src/dal/bill-runs/review/update-review-licence.dal.js'

// Thing under test
import SubmitReviewLicenceService from '../../../../src/services/bill-runs/review/submit-review-licence.service.js'

describe('Bill Runs - Review - Submit Review Licence Service', () => {
  let payload
  let reviewLicence
  let updateReviewLicenceDalStub
  let yarStub

  beforeEach(async () => {
    reviewLicence = BillRunsReviewFixture.reviewLicence()

    updateReviewLicenceDalStub = vi.spyOn(UpdateReviewLicenceDal, 'default').mockResolvedValue()

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    describe('and the user is updating the status', () => {
      beforeEach(() => {
        payload = { 'licence-status': 'ready' }
      })

      it('sets a flash message and updates the status of the review licence', async () => {
        await SubmitReviewLicenceService(reviewLicence.id, yarStub, payload)

        // Check we save the status change
        expect(updateReviewLicenceDalStub).toHaveBeenCalledWith({ status: 'ready' }, reviewLicence.id)

        // Check we add the flash message
        const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

        expect(flashType).toEqual('banner')
        expect(bannerMessage).toEqual('Licence changed to ready.')
      })
    })

    describe('and the user is updating the progress', () => {
      describe('to mark it as "in progress"', () => {
        beforeEach(() => {
          payload = { 'mark-progress': 'mark' }
        })

        it('sets a flash message and updates the progress of the review licence', async () => {
          await SubmitReviewLicenceService(reviewLicence.id, yarStub, payload)

          // Check we save the status change
          expect(updateReviewLicenceDalStub).toHaveBeenCalledWith({ progress: true }, reviewLicence.id)

          // Check we add the flash message
          const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

          expect(flashType).toEqual('banner')
          expect(bannerMessage).toEqual('This licence has been marked.')
        })
      })

      describe('to unmark it', () => {
        beforeEach(() => {
          payload = { 'mark-progress': 'unmark' }
        })

        it('sets a flash message and updates the progress of the review licence', async () => {
          await SubmitReviewLicenceService(reviewLicence.id, yarStub, payload)

          // Check we save the status change
          expect(updateReviewLicenceDalStub).toHaveBeenCalledWith({ progress: false }, reviewLicence.id)

          // Check we add the flash message
          const [flashType, bannerMessage] = yarStub.flash.mock.calls[0]

          expect(flashType).toEqual('banner')
          expect(bannerMessage).toEqual('The progress mark for this licence has been removed.')
        })
      })
    })
  })
})
