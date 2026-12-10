// Test framework
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Test helpers
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import FetchLicenceDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-licence.dal.js'

describe('Licence Monitoring Stations - Setup - Fetch Licence DAL', () => {
  let licence

  beforeAll(async () => {
    licence = await LicenceHelper.add()
  })

  afterAll(async () => {
    await licence.$query().delete()
  })

  describe('when the licence exists', () => {
    it('returns the licence with the data needed to determine if it has ended', async () => {
      const result = await FetchLicenceDal(licence.licenceRef)

      expect(result).toEqual({
        expiredDate: null,
        id: licence.id,
        lapsedDate: null,
        licenceRef: licence.licenceRef,
        revokedDate: null
      })
    })
  })

  describe('when the licence does not exist', () => {
    it('returns undefined', async () => {
      const result = await FetchLicenceDal(generateUUID())

      expect(result).toBeUndefined()
    })
  })
})
