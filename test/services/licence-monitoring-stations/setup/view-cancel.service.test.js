// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import SessionModelStub from 'water-abstraction-engine/test/stubs/session.stub.js'

// Things we need to stub
import * as FetchSessionDal from 'water-abstraction-engine/dal/fetch-session.dal.js'

// Thing under test
import ViewCancelService from '../../../../src/services/licence-monitoring-stations/setup/view-cancel.service.js'

describe('Licence Monitoring Stations - Setup - View Cancel Service', () => {
  let session

  beforeEach(() => {
    session = SessionModelStub({
      label: 'LABEL',
      licenceRef: 'LICENCE_REF',
      reduceAtThreshold: null,
      stopOrReduce: 'stop',
      threshold: 100,
      unit: 'Ml/d'
    })

    vi.spyOn(FetchSessionDal, 'default').mockResolvedValue(session)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when called', () => {
    it('returns page data for the view', async () => {
      const result = await ViewCancelService(session.id)

      expect(result).toEqual({
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${session.id}/check`,
          text: 'Back'
        },
        licenceRef: 'LICENCE_REF',
        pageTitle: 'You are about to cancel this tag',
        pageTitleCaption: 'LABEL',
        threshold: '100Ml/d',
        type: 'Stop'
      })
    })
  })
})
