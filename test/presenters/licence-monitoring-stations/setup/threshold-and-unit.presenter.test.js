// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import ThresholdAndUnitPresenter from '../../../../src/presenters/licence-monitoring-stations/setup/threshold-and-unit.presenter.js'

describe('Licence Monitoring Station - Setup - Threshold and Unit presenter', () => {
  let session

  beforeEach(() => {
    session = {
      id: generateUUID(),
      label: 'MONITORING STATION X',
      monitoringStationId: generateUUID()
    }
  })

  describe('when provided with a session', () => {
    it('correctly presents the data', () => {
      const result = ThresholdAndUnitPresenter(session)

      expect(result).toEqual({
        backLink: { href: `/system/monitoring-stations/${session.monitoringStationId}`, text: 'Back' },
        displayUnits: [
          { checked: false, hint: { text: 'megalitres per day' }, text: 'Ml/d', value: 'Ml/d' },
          { checked: false, hint: { text: 'cubic metres per second' }, text: 'm3/s', value: 'm3/s' },
          { checked: false, hint: { text: 'cubic metres per day' }, text: 'm3/d', value: 'm3/d' },
          { checked: false, hint: { text: 'litres per second' }, text: 'l/s', value: 'l/s' },
          { checked: false, hint: { text: 'metres above ordnance datum' }, text: 'mAOD', value: 'mAOD' },
          { checked: false, hint: { text: 'metres below ordnance datum' }, text: 'mBOD', value: 'mBOD' },
          { checked: false, hint: { text: 'metres above sea datum' }, text: 'mASD', value: 'mASD' },
          { checked: false, hint: { text: 'metres' }, text: 'm', value: 'm' },
          { checked: false, hint: { text: 'south level datum' }, text: 'SLD', value: 'SLD' },
          { checked: false, hint: { text: 'cubic foot per second' }, text: 'ft3/s', value: 'ft3/s' },
          { checked: false, hint: { text: 'gallons per day' }, text: 'gpd', value: 'gpd' },
          { checked: false, hint: { text: 'million gallons per day' }, text: 'Mgpd', value: 'Mgpd' }
        ],
        pageTitle: 'What is the licence hands-off flow or level threshold?',
        pageTitleCaption: session.label,
        threshold: null
      })
    })
  })

  describe('the "displayUnits" property', () => {
    describe('when the user has previously entered the unit', () => {
      beforeEach(() => {
        session.unit = 'mASD'
      })

      it('returns the "displayUnits" property populated to re-select the option', () => {
        const result = ThresholdAndUnitPresenter(session)

        expect(result.displayUnits).toEqual([
          { checked: false, hint: { text: 'megalitres per day' }, text: 'Ml/d', value: 'Ml/d' },
          { checked: false, hint: { text: 'cubic metres per second' }, text: 'm3/s', value: 'm3/s' },
          { checked: false, hint: { text: 'cubic metres per day' }, text: 'm3/d', value: 'm3/d' },
          { checked: false, hint: { text: 'litres per second' }, text: 'l/s', value: 'l/s' },
          { checked: false, hint: { text: 'metres above ordnance datum' }, text: 'mAOD', value: 'mAOD' },
          { checked: false, hint: { text: 'metres below ordnance datum' }, text: 'mBOD', value: 'mBOD' },
          { checked: true, hint: { text: 'metres above sea datum' }, text: 'mASD', value: 'mASD' },
          { checked: false, hint: { text: 'metres' }, text: 'm', value: 'm' },
          { checked: false, hint: { text: 'south level datum' }, text: 'SLD', value: 'SLD' },
          { checked: false, hint: { text: 'cubic foot per second' }, text: 'ft3/s', value: 'ft3/s' },
          { checked: false, hint: { text: 'gallons per day' }, text: 'gpd', value: 'gpd' },
          { checked: false, hint: { text: 'million gallons per day' }, text: 'Mgpd', value: 'Mgpd' }
        ])
      })
    })
  })

  describe('the "threshold" property', () => {
    describe('when the user has previously entered threshold amount', () => {
      beforeEach(() => {
        session.threshold = '1000'
      })

      it('returns the "threshold" property populated to re-select the option', () => {
        const result = ThresholdAndUnitPresenter(session)

        expect(result.threshold).toEqual('1000')
      })
    })
  })
})
