/**
 * Fetches the SROC charge versions to be processed as part of supplementary billing for a region
 * @module FetchChargeVersionsDal
 */

import ChargeVersionModel from 'water-abstraction-engine/models/charge-version.model.js'
import Objection from 'water-abstraction-engine/wrappers/objection.wrapper.js'
import Workflow from 'water-abstraction-engine/models/workflow.model.js'

/**
 * Fetches the SROC charge versions to be processed as part of supplementary billing for a region
 *
 * To be selected, charge versions must
 *
 * - be linked to a licence flagged for SROC supplementary billing
 * - be linked to a licence which is linked to the selected region
 * - have the scheme 'sroc'
 * - have a start date on or before the end of the billing period
 * - not have a status of draft
 * - not be linked to a licence in the workflow
 *
 * The charge versions are returned ordered by billing account then licence, along with their licence (and its region),
 * change reason, and charge references (with their charge category and charge elements).
 *
 * @param {string} regionId - UUID of the region being billed that the licences must be linked to
 * @param {object} billingPeriod - Object with a `startDate` and `endDate` property representing the period being billed
 *
 * @returns {Promise<module:ChargeVersionModel[]>} The matching charge versions and their related records
 */
export default async function fetchChargeVersionsDal(regionId, billingPeriod) {
  return ChargeVersionModel.query()
    .select([
      'chargeVersions.id',
      'chargeVersions.scheme',
      'chargeVersions.startDate',
      'chargeVersions.endDate',
      'chargeVersions.billingAccountId',
      'chargeVersions.status'
    ])
    .innerJoinRelated('licence')
    .where('licence.includeInSrocBilling', true)
    .where('licence.regionId', regionId)
    .where('chargeVersions.scheme', 'sroc')
    .where('chargeVersions.startDate', '<=', billingPeriod.endDate)
    .whereNot('chargeVersions.status', 'draft')
    .whereNotExists(
      Workflow.query()
        .select(1)
        .whereColumn('chargeVersions.licenceId', 'workflows.licenceId')
        .whereNull('workflows.deletedAt')
    )
    .orderBy([{ column: 'chargeVersions.billingAccountId' }, { column: 'chargeVersions.licenceId' }])
    .withGraphFetched('licence')
    .modifyGraph('licence', (builder) => {
      builder.select([
        'id',
        'licenceRef',
        'waterUndertaker',
        Objection.ref('licences.regions:historicalAreaCode').castText().as('historicalAreaCode'),
        Objection.ref('licences.regions:regionalChargeArea').castText().as('regionalChargeArea'),
        'startDate',
        'expiredDate',
        'lapsedDate',
        'revokedDate'
      ])
    })
    .withGraphFetched('licence.region')
    .modifyGraph('licence.region', (builder) => {
      builder.select(['id', 'chargeRegionId'])
    })
    .withGraphFetched('changeReason')
    .modifyGraph('changeReason', (builder) => {
      builder.select(['triggersMinimumCharge'])
    })
    .withGraphFetched('chargeReferences')
    .modifyGraph('chargeReferences', (builder) => {
      builder.select(['id', 'source', 'loss', 'volume', 'adjustments', 'additionalCharges', 'description'])
    })
    .withGraphFetched('chargeReferences.chargeCategory')
    .modifyGraph('chargeReferences.chargeCategory', (builder) => {
      builder.select(['reference', 'shortDescription'])
    })
    .withGraphFetched('chargeReferences.chargeElements')
    .modifyGraph('chargeReferences.chargeElements', (builder) => {
      builder.select([
        'id',
        'abstractionPeriodStartDay',
        'abstractionPeriodStartMonth',
        'abstractionPeriodEndDay',
        'abstractionPeriodEndMonth'
      ])
    })
}
