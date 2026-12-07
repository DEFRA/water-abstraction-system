// Test framework
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Test helpers
import BillingAccountHelper from 'water-abstraction-engine/test/helpers/billing-account.helper.js'
import BillRunHelper from 'water-abstraction-engine/test/helpers/bill-run.helper.js'
import BillRunModel from 'water-abstraction-engine/models/bill-run.model.js'
import ChangeReasonHelper from 'water-abstraction-engine/test/helpers/change-reason.helper.js'
import ChargeCategoryHelper from 'water-abstraction-engine/test/helpers/charge-category.helper.js'
import ChargeElementHelper from 'water-abstraction-engine/test/helpers/charge-element.helper.js'
import ChargeReferenceHelper from 'water-abstraction-engine/test/helpers/charge-reference.helper.js'
import ChargeVersionHelper from 'water-abstraction-engine/test/helpers/charge-version.helper.js'
import LicenceHelper from 'water-abstraction-engine/test/helpers/licence.helper.js'
import RegionHelper from 'water-abstraction-engine/test/helpers/region.helper.js'
import BillRunError from '../../../../src/errors/bill-run.error.js'
import FetchChargeVersionsService from '../../../../src/services/bill-runs/supplementary/fetch-charge-versions.service.js'

// Things we need to stub
import * as ChargingModuleGenerateBillRunRequest from '../../../../src/requests/charging-module/generate-bill-run.request.js'
import * as FetchPreviousTransactionsDal from '../../../../src/dal/bill-runs/fetch-previous-transactions.dal.js'
import * as GenerateTransactionsService from '../../../../src/services/bill-runs/generate-transactions.service.js'
import * as PersistBillDataDal from '../../../../src/dal/bill-runs/persist-bill-data.dal.js'
import * as SendTransactionsService from '../../../../src/services/bill-runs/send-transactions.service.js'

// Thing under test
import ProcessBillingPeriodService from '../../../../src/services/bill-runs/supplementary/process-billing-period.service.js'

const CHANGE_NEW_AGREEMENT_INDEX = 2
const REGION_SOUTH_WEST_INDEX = 4

describe('Bill Runs - Supplementary - Process Billing Period service', () => {
  const billingPeriod = {
    endDate: new Date('2023-03-31'),
    startDate: new Date('2022-04-01')
  }

  let billRun
  let billingAccount
  let chargeCategory
  let changeReason
  let chargeElement
  let chargeReference
  let chargeVersion
  let chargeVersions
  let licence
  let persistBillDataDalStub
  let region

  beforeEach(async () => {
    region = RegionHelper.select(REGION_SOUTH_WEST_INDEX)

    licence = await LicenceHelper.add({ includeInSrocBilling: true, regionId: region.id })
    changeReason = ChangeReasonHelper.select(CHANGE_NEW_AGREEMENT_INDEX)
    billingAccount = await BillingAccountHelper.add()
    chargeCategory = ChargeCategoryHelper.select()

    billRun = await BillRunHelper.add({ regionId: region.id })

    vi.spyOn(FetchPreviousTransactionsDal, 'default').mockResolvedValue([])
    persistBillDataDalStub = vi.spyOn(PersistBillDataDal, 'default').mockResolvedValue(true)
  })

  afterEach(async () => {
    await licence.$query().delete()
    await billingAccount.$query().delete()
    await billRun.$query().delete()

    if (chargeElement) {
      await chargeElement.$query().delete()
    }

    if (chargeReference) {
      await chargeReference.$query().delete()
    }

    if (chargeVersion) {
      await chargeVersion.$query().delete()
    }

    vi.restoreAllMocks()
  })

  describe('when the service is called', () => {
    describe('and there are no charge versions to process', () => {
      beforeEach(() => {
        chargeVersions = []
      })

      it('returns false (bill run is empty)', async () => {
        const result = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions)

        expect(result).toBe(false)
      })
    })

    describe('and there are charge versions to process', () => {
      describe('but none of them are billable', () => {
        describe('because the billable days calculated as 0', () => {
          beforeEach(async () => {
            chargeVersion = await ChargeVersionHelper.add({
              billingAccountId: billingAccount.id,
              changeReasonId: changeReason.id,
              licenceId: licence.id,
              startDate: new Date(2022, 7, 1, 9)
            })

            chargeReference = await ChargeReferenceHelper.add({
              abstractionPeriodEndDay: 31,
              abstractionPeriodEndMonth: 3,
              abstractionPeriodStartDay: 1,
              abstractionPeriodStartMonth: 4,
              adjustments: { aggregate: null, charge: null, s126: null, s127: false, s130: false, winter: false },
              chargeCategoryId: chargeCategory.id,
              chargeVersionId: chargeVersion.id,
              description: 'Charge reference 1 - Mineral washing',
              scheme: 'sroc'
            })

            chargeElement = await ChargeElementHelper.add({
              abstractionPeriodEndDay: 31,
              abstractionPeriodEndMonth: 5,
              abstractionPeriodStartDay: 1,
              abstractionPeriodStartMonth: 4,
              chargeReferenceId: chargeReference.id
            })

            const chargeVersionData = await FetchChargeVersionsService(licence.regionId, billingPeriod)

            chargeVersions = chargeVersionData.chargeVersions
          })

          describe('and there are no previous billed transactions', () => {
            it('returns false (bill run is empty)', async () => {
              const result = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions)

              expect(result).toBe(false)
            })
          })
        })

        describe('because the charge version status is "superseded"', () => {
          describe('and there are no previously billed transactions', () => {
            beforeEach(async () => {
              chargeVersion = await ChargeVersionHelper.add({
                billingAccountId: billingAccount.id,
                changeReasonId: changeReason.id,
                licenceId: licence.id,
                startDate: new Date(2022, 7, 1, 9),
                status: 'superseded'
              })

              chargeReference = await ChargeReferenceHelper.add({
                abstractionPeriodEndDay: 31,
                abstractionPeriodEndMonth: 3,
                abstractionPeriodStartDay: 1,
                abstractionPeriodStartMonth: 4,
                adjustments: { aggregate: null, charge: null, s126: null, s127: false, s130: false, winter: false },
                chargeCategoryId: chargeCategory.id,
                chargeVersionId: chargeVersion.id,
                description: 'Charge reference 1 - Mineral washing',
                scheme: 'sroc'
              })

              chargeElement = await ChargeElementHelper.add({
                abstractionPeriodEndDay: 31,
                abstractionPeriodEndMonth: 3,
                abstractionPeriodStartDay: 1,
                abstractionPeriodStartMonth: 4,
                chargeReferenceId: chargeReference.id
              })

              const chargeVersionData = await FetchChargeVersionsService(licence.regionId, billingPeriod)

              chargeVersions = chargeVersionData.chargeVersions
            })

            it('returns false (bill run is empty)', async () => {
              const result = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions)

              expect(result).toBe(false)
            })
          })
        })
      })

      describe('and they are billable', () => {
        beforeEach(async () => {
          chargeVersion = await ChargeVersionHelper.add({
            billingAccountId: billingAccount.id,
            changeReasonId: changeReason.id,
            licenceId: licence.id,
            startDate: new Date(2022, 7, 1, 9)
          })

          chargeReference = await ChargeReferenceHelper.add({
            abstractionPeriodEndDay: 31,
            abstractionPeriodEndMonth: 3,
            abstractionPeriodStartDay: 1,
            abstractionPeriodStartMonth: 4,
            adjustments: { aggregate: null, charge: null, s126: null, s127: false, s130: false, winter: false },
            chargeCategoryId: chargeCategory.id,
            chargeVersionId: chargeVersion.id,
            description: 'Charge reference 1 - Mineral washing',
            scheme: 'sroc'
          })

          chargeElement = await ChargeElementHelper.add({
            abstractionPeriodEndDay: 31,
            abstractionPeriodEndMonth: 3,
            abstractionPeriodStartDay: 1,
            abstractionPeriodStartMonth: 4,
            chargeReferenceId: chargeReference.id
          })

          const chargeVersionData = await FetchChargeVersionsService(licence.regionId, billingPeriod)

          chargeVersions = chargeVersionData.chargeVersions

          const sentTransactions = [
            {
              adjustmentFactor: 1,
              aggregateFactor: 0.562114443,
              authorisedDays: 365,
              authorisedQuantity: 6.82,
              billableDays: 214,
              billableQuantity: 6.82,
              billLicenceId: '594fc25e-99c1-440a-8b88-b507ee17738a',
              chargeCategoryCode: '4.4.5',
              chargeCategoryDescription:
                'Low loss, non-tidal, restricted water, up to and including 5,000 ML/yr, Tier 1 model',
              chargeReferenceId: '32058a19-4813-4ee7-808b-a0559deb8469',
              chargeType: 'standard',
              credit: false,
              description: 'Water abstraction charge: Mineral washing',
              endDate: new Date('2022-10-31'),
              externalId: '7e752fa6-a19c-4779-b28c-6e536f028795',
              id: '9b092372-1a26-436a-bf1f-b5eb3f9aca44',
              loss: 'low',
              newLicence: false,
              purposes: [{}],
              scheme: 'sroc',
              season: 'all year',
              secondPartCharge: false,
              section126Factor: 1,
              section127Agreement: false,
              section130Agreement: false,
              source: 'non-tidal',
              startDate: new Date('2022-04-01'),
              status: 'charge_created',
              supportedSource: false,
              supportedSourceName: null,
              volume: 6.82,
              waterCompanyCharge: true,
              waterUndertaker: false,
              winterOnly: false
            }
          ]

          vi.spyOn(SendTransactionsService, 'default').mockResolvedValue(sentTransactions)
          vi.spyOn(ChargingModuleGenerateBillRunRequest, 'default').mockResolvedValue({
            response: {},
            succeeded: true
          })
        })

        it('returns true (bill run is not empty)', async () => {
          const result = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions)

          expect(persistBillDataDalStub).toHaveBeenCalledOnce()
          expect(result).toBe(true)
        })
      })
    })
  })

  describe('when the service errors', () => {
    beforeEach(async () => {
      chargeVersion = await ChargeVersionHelper.add({
        billingAccountId: billingAccount.id,
        changeReasonId: changeReason.id,
        licenceId: licence.id
      })

      chargeReference = await ChargeReferenceHelper.add({
        abstractionPeriodEndDay: 31,
        abstractionPeriodEndMonth: 3,
        abstractionPeriodStartDay: 1,
        abstractionPeriodStartMonth: 4,
        adjustments: { aggregate: null, charge: null, s126: null, s127: true, s130: false, winter: false },
        chargeCategoryId: chargeCategory.id,
        chargeVersionId: chargeVersion.id,
        description: 'Charge reference 1 - Mineral washing',
        scheme: 'sroc'
      })

      chargeElement = await ChargeElementHelper.add({ chargeReferenceId: chargeReference.id })

      const chargeVersionData = await FetchChargeVersionsService(licence.regionId, billingPeriod)

      chargeVersions = chargeVersionData.chargeVersions
    })

    describe('because generating the calculated transactions fails', () => {
      beforeEach(async () => {
        vi.spyOn(GenerateTransactionsService, 'default').mockImplementation(() => {
          throw new Error()
        })
      })

      it('throws a BillRunError with the correct code', async () => {
        const error = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions).catch((e) => {
          return e
        })

        expect(error).toBeInstanceOf(BillRunError)
        expect(error.code).toEqual(BillRunModel.errorCodes.failedToPrepareTransactions)
      })
    })

    describe('because sending the transactions fails', () => {
      beforeEach(async () => {
        const thrownError = new BillRunError(new Error(), BillRunModel.errorCodes.failedToCreateCharge)

        vi.spyOn(SendTransactionsService, 'default').mockRejectedValue(thrownError)
      })

      it('throws a BillRunError with the correct code', async () => {
        const error = await ProcessBillingPeriodService(billRun, billingPeriod, chargeVersions).catch((e) => {
          return e
        })

        expect(error).toBeInstanceOf(BillRunError)
        expect(error.code).toEqual(BillRunModel.errorCodes.failedToCreateCharge)
      })
    })
  })
})
