// Test framework
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceSupplementaryYearHelper from 'water-abstraction-engine/test/helpers/licence-supplementary-year.helper.js'
import LicenceSupplementaryYearModel from 'water-abstraction-engine/models/licence-supplementary-year.model.js'

// Thing under test
import FetchLicenceSupplementaryYearsDal from '../../../../src/dal/bill-runs/setup/fetch-licence-supplementary-years.dal.js'

describe('Bill Runs - Setup - Fetch Licence Supplementary Years dal', () => {
  const regionId = 'acbfbba3-d5ac-422e-9e48-8683c1797e86'

  let licence
  let twoPartTariff

  beforeAll(async () => {
    licence = await LicenceHelper.add({ regionId })
  })

  afterAll(async () => {
    await licence.$query().delete()
  })

  describe('when provided with data that will return years selected for supplementary billing', () => {
    beforeEach(async () => {
      twoPartTariff = true

      await LicenceSupplementaryYearHelper.add({ financialYearEnd: 2023, licenceId: licence.id, twoPartTariff: true })
      await LicenceSupplementaryYearHelper.add({ financialYearEnd: 2024, licenceId: licence.id, twoPartTariff: true })
      await LicenceSupplementaryYearHelper.add({ financialYearEnd: 2022, licenceId: licence.id, twoPartTariff: true })
    })

    afterEach(async () => {
      await LicenceSupplementaryYearModel.query().delete().where('licenceId', licence.id)
    })

    it('returns an array of the years selected for supplementary billing', async () => {
      const result = await FetchLicenceSupplementaryYearsDal(regionId, twoPartTariff)

      expect(result).toEqual([{ financialYearEnd: 2024 }, { financialYearEnd: 2023 }, { financialYearEnd: 2022 }])
    })
  })

  describe('when provided with data that will not return any years for supplementary billing', () => {
    beforeEach(async () => {
      twoPartTariff = false

      await LicenceSupplementaryYearHelper.add({ financialYearEnd: 2022, licenceId: licence.id, twoPartTariff: true })
    })

    afterEach(async () => {
      await LicenceSupplementaryYearModel.query().delete().where('licenceId', licence.id)
    })

    it('returns an empty array', async () => {
      const result = await FetchLicenceSupplementaryYearsDal(regionId, twoPartTariff)

      expect(result).toEqual([])
    })
  })
})
