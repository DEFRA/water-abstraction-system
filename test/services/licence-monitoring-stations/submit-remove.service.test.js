// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import YarStub from 'water-abstraction-engine/test/stubs/yar.stub.js'
import { generateLicenceRef, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Things we need to stub
import * as RemoveTagDal from '../../../src/dal/licence-monitoring-stations/remove-tag.dal.js'

// Thing under test
import SubmitRemoveService from '../../../src/services/licence-monitoring-stations/submit-remove.service.js'

describe('Licence Monitoring Stations - Submit Remove service', () => {
  let licenceMonitoringStationId
  let payload
  let removeTagDalStub
  let yarStub

  beforeEach(() => {
    licenceMonitoringStationId = generateUUID()

    payload = { licenceRef: generateLicenceRef() }

    removeTagDalStub = vi.spyOn(RemoveTagDal, 'default').mockResolvedValue()

    yarStub = YarStub()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('when a user submits the licence monitoring station to be removed', () => {
    it('calls the "RemoveTagDal" to soft delete the licence monitoring station', async () => {
      await SubmitRemoveService(licenceMonitoringStationId, payload, yarStub)

      expect(removeTagDalStub).toHaveBeenCalledExactlyOnceWith(licenceMonitoringStationId)
    })

    it('sets the notification message title to "Updated" and the text to "Tag removed for [licence ref]"', async () => {
      await SubmitRemoveService(licenceMonitoringStationId, payload, yarStub)

      const [flashType, notification] = yarStub.flash.mock.calls[0]

      expect(flashType).toEqual('notification')
      expect(notification).toEqual({ text: `Tag removed for ${payload.licenceRef}`, titleText: 'Updated' })
    })
  })
})
