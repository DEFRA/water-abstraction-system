/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @module FullConditionPresenter
 */

import { checkUrl } from 'water-abstraction-engine/lib/check-page.lib.js'

/**
 * Formats data for `/licence-monitoring-stations/setup/{sessionId}/full-condition`
 *
 * @param {module:SessionModel} session - The licence monitoring station setup session instance
 * @param {module:LicenceVersionPurposeConditionModel[]} conditions - Array of licence version purpose conditions to be
 * displayed as options
 *
 * @returns {object} The data formatted for the view template
 */
export default function fullConditionPresenter(session, conditions) {
  const { label, licenceRef, conditionId } = session

  const radioButtons = _generateRadioButtons(conditions, conditionId)

  const pageTitle =
    conditions.length === 0
      ? `There are no flow or level cessation conditions for licence ${licenceRef}`
      : `Select the full condition for licence ${licenceRef}`

  return {
    backLink: {
      href: checkUrl(session, `/system/licence-monitoring-stations/setup/${session.id}/licence-number`),
      text: 'Back'
    },
    pageTitle,
    pageTitleCaption: label,
    radioButtons
  }
}

function _generateRadioButtons(conditions, conditionId) {
  if (conditions.length === 0) {
    return []
  }

  const conditionRadioButtons = conditions.map((row, index) => {
    const hintText = [
      row.notes ?? '',
      `(Additional information 1: ${row.param1 || 'None'})`,
      `(Additional information 2: ${row.param2 || 'None'})`
    ]
      .join(' ')
      // If row.notes was null then our joined string starts with a space, so we trim it
      .trim()

    return {
      checked: row.id === conditionId,
      hint: {
        text: hintText
      },
      text: `${row.displayTitle} ${index + 1}`,
      value: row.id
    }
  })

  return [
    ...conditionRadioButtons,
    {
      divider: 'or'
    },
    {
      checked: conditionId === 'no_condition',
      text: 'The condition is not listed for this licence',
      value: 'no_condition'
    }
  ]
}
