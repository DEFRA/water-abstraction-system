// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import LicenceVersionHelper from 'water-abstraction-engine/test/helpers/licence-version.helper.js'
import LicenceVersionPurposeConditionHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition.helper.js'
import LicenceVersionPurposeConditionTypeHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose-condition-type.helper.js'
import LicenceVersionPurposeHelper from 'water-abstraction-engine/test/helpers/licence-version-purpose.helper.js'

// Thing under test
import FetchFullConditionDal from '../../../../src/dal/licence-monitoring-stations/setup/fetch-full-condition.dal.js'

const CES_CONDITION_TYPE = LicenceVersionPurposeConditionTypeHelper.select(20)
const NON_CES_CONDITION_TYPE = LicenceVersionPurposeConditionTypeHelper.select(19)

describe('Licence Monitoring Stations - Setup - Fetch Full Condition dal', () => {
  let licence

  beforeEach(async () => {
    licence = await LicenceHelper.add()
  })

  describe('when called', () => {
    let conditionA
    let conditionB
    let anotherLicenceCondition
    let nonCessationCondition
    let supersededCondition

    beforeEach(async () => {
      conditionA = await _generateData(licence.id, 'current', CES_CONDITION_TYPE.id, { notes: 'CONDITION_A' })
      conditionB = await _generateData(licence.id, 'current', CES_CONDITION_TYPE.id, { notes: 'CONDITION_B' })

      // Generate a condition with an earlier createdAt date to test distinctOn
      await _generateData(licence.id, 'current', CES_CONDITION_TYPE.id, {
        licenceVersionPurposeCondition: { createdAt: new Date(conditionA.createdAt.getTime() - 1000) },
        notes: conditionA.notes
      })

      const anotherLicence = await LicenceHelper.add()

      anotherLicenceCondition = await _generateData(anotherLicence.id, 'current', CES_CONDITION_TYPE.id, {
        notes: 'CONDITION_ON_ANOTHER_LICENCE'
      })

      nonCessationCondition = await _generateData(licence.id, 'current', NON_CES_CONDITION_TYPE.id, {
        notes: 'NON_CES_CONDITION'
      })

      supersededCondition = await _generateData(licence.id, 'superseded', CES_CONDITION_TYPE.id, {
        notes: 'SUPERSEDED_CONDITION'
      })
    })

    it('returns current CES conditions for the specified licence', async () => {
      const results = await FetchFullConditionDal(licence.id)

      const ids = results.map((condition) => {
        return condition.id
      })

      expect(ids).toEqual([conditionA.id, conditionB.id])
    })

    it('does not return conditions from other licences', async () => {
      const results = await FetchFullConditionDal(licence.id)

      const ids = results.map((condition) => {
        return condition.id
      })

      expect(ids).not.toContainEqual(anotherLicenceCondition.id)
    })

    it('does not return non-CES conditions', async () => {
      const results = await FetchFullConditionDal(licence.id)

      const ids = results.map((condition) => {
        return condition.id
      })

      expect(ids).not.toContainEqual(nonCessationCondition.id)
    })

    it('does not return superseded conditions', async () => {
      const results = await FetchFullConditionDal(licence.id)

      const ids = results.map((condition) => {
        return condition.id
      })

      expect(ids).not.toContainEqual(supersededCondition.id)
    })
  })
})

async function _generateData(licenceId, status, conditionTypeId, options = {}) {
  const licenceVersion = await LicenceVersionHelper.add({
    licenceId,
    status
  })

  const licenceVersionPurpose = await LicenceVersionPurposeHelper.add({
    licenceVersionId: licenceVersion.id
  })

  return LicenceVersionPurposeConditionHelper.add({
    licenceVersionPurposeConditionTypeId: conditionTypeId,
    licenceVersionPurposeId: licenceVersionPurpose.id,
    notes: options.notes,
    param1: options.param1,
    param2: options.param2,
    ...options.licenceVersionPurposeCondition
  })
}
