// Test framework
import { beforeEach, describe, expect, it } from 'vitest'

// Test helpers
import { generateLicenceRef, generateUUID } from 'water-abstraction-engine/test/generators.js'

// Thing under test
import LicenceNumberPresenter from '../../../../src/presenters/licence-monitoring-stations/setup/licence-number.presenter.js'

describe('Licence Monitoring Station - Setup - Licence Number Presenter', () => {
  let session

  beforeEach(() => {
    session = {
      id: generateUUID(),
      label: 'MONITORING STATION X',
      licenceRef: generateLicenceRef()
    }
  })

  describe('when called', () => {
    it('returns page data for the view', () => {
      const result = LicenceNumberPresenter(session)

      expect(result).toEqual({
        backLink: {
          href: `/system/licence-monitoring-stations/setup/${session.id}/stop-or-reduce`,
          text: 'Back'
        },
        licenceRef: session.licenceRef,
        pageTitle: 'Enter the licence number this threshold applies to',
        pageTitleCaption: session.label
      })
    })
  })
})
