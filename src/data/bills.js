/**
 * Bills — PHASE 1 mock data.
 *
 * A bill snapshots the commercial terms at the time of issue: `pricePerPerson`
 * is copied onto the bill, exactly like on a trip, so reprinting a 2024 invoice
 * two years later still shows the 2024 rate.
 *
 * Maps to Firestore `bills/{id}` in Phase 2.
 */
export const bills = [
  {
    id: 'AH/2026-27/0148',
    tripId: 'TRP-2026-039',
    date: '2026-08-20',
    status: 'Paid',
    customerName: 'Zephyr Analytics Pvt Ltd',
    customerAddress: 'Plot 27, Infopark Phase II, Kakkanad, Kochi – 682042',
    customerPhone: '+91 99493 55107',
    customerEmail: 'accounts@zephyranalytics.example',
    customerGstin: '32ZEPHY4412L1Z8',
    groupType: 'Corporate',
    destination: 'Munnar',
    packageName: 'Munnar Tea Country Retreat',
    travelDate: '2026-08-22',
    travellers: 28,
    days: 4,
    pricePerPerson: 11200,
    extraCharges: [{ label: 'Conference room and A/V hire', amount: 14500 }],
    discount: 8000,
    advancePaid: 320000,
    paymentMode: 'Bank Transfer',
    paymentRef: 'NEFT / HDFC / 8841207734',
    notes: 'Balance settled on 20 Aug 2026. GST invoice issued separately against the same trip.',
  },
  {
    id: 'AH/2026-27/0141',
    tripId: 'TRP-2026-037',
    date: '2026-07-09',
    status: 'Paid',
    customerName: 'Vetri Matriculation School',
    customerAddress: '14 Kamarajar Road, Peelamedu, Coimbatore – 641004',
    customerPhone: '+91 94430 55621',
    customerEmail: 'office@vetrischool.example.in',
    customerGstin: '',
    groupType: 'School',
    destination: 'Ooty',
    packageName: 'Ooty Classic Escape',
    travelDate: '2026-07-11',
    travellers: 88,
    days: 3,
    pricePerPerson: 9200,
    extraCharges: [{ label: 'Standby nurse for 3 days', amount: 12000 }],
    discount: 16000,
    advancePaid: 400000,
    paymentMode: 'Cheque',
    paymentRef: 'Cheque 448120 / Indian Bank',
    notes: 'School rate applied. Two staff rooms provided complimentary.',
  },
  {
    id: 'AH/2026-27/0136',
    tripId: 'TRP-2026-035',
    date: '2026-06-10',
    status: 'Paid',
    customerName: 'Raghavan Family',
    customerAddress: '7B Lakshmi Nagar, Saibaba Colony, Coimbatore – 641011',
    customerPhone: '+91 98430 71120',
    customerEmail: 'priya.raghavan@example.in',
    customerGstin: '',
    groupType: 'Family',
    destination: 'Ooty',
    packageName: 'Ooty Classic Escape',
    travelDate: '2026-06-12',
    travellers: 6,
    days: 3,
    pricePerPerson: 9500,
    extraCharges: [],
    discount: 0,
    advancePaid: 57000,
    paymentMode: 'UPI',
    paymentRef: 'UPI / 462201884471',
    notes: 'Paid in full at booking.',
  },
  {
    id: 'AH/2026-27/0152',
    tripId: 'TRP-2026-041',
    date: '2026-08-19',
    status: 'Issued',
    customerName: 'Sri Krishna College of Technology',
    customerAddress: 'Kovaipudur, Coimbatore – 641042',
    customerPhone: '+91 98407 21134',
    customerEmail: 'studentaffairs@skct.example.in',
    customerGstin: '33SKCTE1129M1ZR',
    groupType: 'College',
    destination: 'Ooty',
    packageName: 'Ooty Classic Escape',
    travelDate: '2026-09-18',
    travellers: 64,
    days: 3,
    pricePerPerson: 9500,
    extraCharges: [{ label: 'Toy-train block booking', amount: 19200 }],
    discount: 12000,
    advancePaid: 200000,
    paymentMode: 'Bank Transfer',
    paymentRef: 'NEFT / SBI / 7712049930',
    notes: 'Balance due 7 days before departure as per the signed agreement.',
  },
  {
    id: 'AH/2026-27/0150',
    tripId: 'TRP-2026-040',
    date: '2026-08-21',
    status: 'Draft',
    customerName: 'Nandhini & Family',
    customerAddress: '22 Anna Salai, Adyar, Chennai – 600020',
    customerPhone: '+91 90031 88245',
    customerEmail: 'nandhini.s@example.com',
    customerGstin: '',
    groupType: 'Family',
    destination: 'Pondicherry',
    packageName: 'Pondicherry French Coast',
    travelDate: '2026-09-05',
    travellers: 9,
    days: 3,
    pricePerPerson: 8200,
    extraCharges: [],
    discount: 3000,
    advancePaid: 0,
    paymentMode: 'UPI',
    paymentRef: '',
    notes: 'Draft — awaiting confirmation of the heritage-villa room category.',
  },
  {
    id: 'AH/2025-26/0117',
    tripId: 'TRP-2025-087',
    date: '2025-09-08',
    status: 'Paid',
    customerName: 'Thomas Enterprises',
    customerAddress: 'Door 41/2210, MG Road, Thrissur – 680001',
    customerPhone: '+91 94470 33218',
    customerEmail: 'finance@thomasent.example.in',
    customerGstin: '32THOMA8871P1ZK',
    groupType: 'Corporate',
    destination: 'Munnar',
    packageName: 'South India Grand Circuit',
    travelDate: '2025-09-12',
    travellers: 34,
    days: 8,
    pricePerPerson: 23000,
    extraCharges: [{ label: 'Second driver for the full circuit', amount: 24000 }],
    discount: 30000,
    advancePaid: 780000,
    paymentMode: 'Bank Transfer',
    paymentRef: 'RTGS / ICICI / 2290448117',
    notes:
      'Historical bill. Rate of ₹23,000 per person is the 2025 agreed price — the Grand Circuit package now sells at ₹24,500 and this invoice must never be re-rated.',
  },
  {
    id: 'AH/2024-25/0061',
    tripId: 'TRP-2024-043',
    date: '2024-10-28',
    status: 'Paid',
    customerName: 'Bharathiar University — Dept. of Commerce',
    customerAddress: 'Maruthamalai Road, Coimbatore – 641046',
    customerPhone: '+91 94890 12047',
    customerEmail: 'commerce.office@bu.example.in',
    customerGstin: '',
    groupType: 'College',
    destination: 'Ooty',
    packageName: 'Ooty Classic Escape',
    travelDate: '2024-11-02',
    travellers: 40,
    days: 3,
    pricePerPerson: 8500,
    extraCharges: [],
    discount: 0,
    advancePaid: 340000,
    paymentMode: 'Cheque',
    paymentRef: 'Cheque 771204 / Canara Bank',
    notes:
      'Historical bill: 40 travellers × ₹8,500 = ₹3,40,000. The current Ooty package price of ₹9,500 does not apply to this invoice.',
  },
  {
    id: 'AH/2025-26/0092',
    tripId: 'TRP-2025-055',
    date: '2025-01-05',
    status: 'Cancelled',
    customerName: 'Anand & Friends',
    customerAddress: '9 Ganapathy Layout, Coimbatore – 641006',
    customerPhone: '+91 89031 74560',
    customerEmail: 'anand.v@example.com',
    customerGstin: '',
    groupType: 'Friends',
    destination: 'Kodaikanal',
    packageName: 'Kodaikanal Serene Getaway',
    travelDate: '2025-01-11',
    travellers: 12,
    days: 3,
    pricePerPerson: 8400,
    extraCharges: [],
    discount: 0,
    advancePaid: 25000,
    paymentMode: 'UPI',
    paymentRef: 'UPI / 220118447712',
    notes:
      'Cancelled by the customer 6 days before departure. ₹5,500 vehicle advance forfeited; ₹19,500 refunded on 14 Jan 2025.',
  },
]

/**
 * GST configuration is per bill, never global: an admin explicitly enables it
 * for a transaction. The Generate Bill workflow applies the fixed 18% rate and
 * the configured company GSTIN; older bills keep their saved rate and GSTIN.
 */
export const GST_TYPE_INTRA = 'CGST_SGST'
export const GST_TYPE_INTER = 'IGST'

/** Fixed rate applied by the admin Generate Bill workflow. */
export const GST_RATE = 18

export const GST_TYPES = [
  { value: GST_TYPE_INTRA, label: 'CGST + SGST (intra-state)' },
  { value: GST_TYPE_INTER, label: 'IGST (inter-state)' },
]

/** Clamp a GST rate to the valid 0–100% range. */
export function normalizeGstRate(value) {
  const rate = Number(value)
  if (!Number.isFinite(rate)) return 0
  return Math.min(Math.max(rate, 0), 100)
}

/** "18" → "18%", "2.5" → "2.5%" (no unnecessary trailing zeros). */
export function formatGstRate(value) {
  const rate = normalizeGstRate(value)
  return Number.isInteger(rate) ? String(rate) : String(Number(rate.toFixed(2)))
}

const roundTwo = (value) => Math.round((Number(value) || 0) * 100) / 100

const savedAmount = (value) => {
  if (value === null || value === undefined || value === '') return null
  const amount = Number(value)
  return Number.isFinite(amount) ? roundTwo(amount) : null
}

/**
 * Bill arithmetic — kept here so the generator, list, preview and PDF all
 * derive exactly the same figures.
 *
 *   Taxable Amount = (Travellers × Rate) + Extras − Discount
 *   GST Amount     = Taxable Amount × GST Rate ÷ 100
 *   Final Payable  = Taxable Amount + GST Amount
 *
 * Saved GST amounts are authoritative when shown (`useSaved`, default). The
 * generator passes `{ useSaved: false }` while building a fresh snapshot, so a
 * rate/discount change is recalculated once and old bills are never re-rated.
 */
export function deriveBillTotals(bill = {}, { useSaved = true } = {}) {
  const subtotal = Math.max(0, (Number(bill.travellers) || 0) * (Number(bill.pricePerPerson) || 0))
  const extras = (bill.extraCharges || []).reduce(
    (sum, charge) => sum + Math.max(0, Number(charge.amount) || 0),
    0,
  )
  const grossAmount = subtotal + extras
  const discount = Math.max(0, Number(bill.discount) || 0)
  const computedTaxable = roundTwo(Math.max(0, grossAmount - discount))

  const gstEnabled = bill.gstEnabled === true
  const gstType = gstEnabled && bill.gstType === GST_TYPE_INTER ? GST_TYPE_INTER : GST_TYPE_INTRA
  const gstRate = gstEnabled ? normalizeGstRate(bill.gstRate) : 0

  const taxableAmount = (useSaved ? savedAmount(bill.taxableAmount) : null) ?? computedTaxable
  const computedGst = gstEnabled ? roundTwo((taxableAmount * gstRate) / 100) : 0
  const gstAmount =
    (useSaved && gstEnabled ? savedAmount(bill.gstAmount) : null) ?? computedGst
  let cgstAmount = 0
  let sgstAmount = 0
  let igstAmount = 0
  if (gstEnabled && gstType === GST_TYPE_INTER) {
    igstAmount = (useSaved ? savedAmount(bill.igstAmount) : null) ?? gstAmount
  } else if (gstEnabled) {
    cgstAmount = (useSaved ? savedAmount(bill.cgstAmount) : null) ?? roundTwo(gstAmount / 2)
    sgstAmount = (useSaved ? savedAmount(bill.sgstAmount) : null) ?? roundTwo(gstAmount - cgstAmount)
  }

  const finalPayableAmount =
    (useSaved && gstEnabled ? savedAmount(bill.finalPayableAmount) : null) ??
    roundTwo(taxableAmount + gstAmount)
  const advancePaid = Math.max(0, Number(bill.advancePaid) || 0)
  const balanceDue = roundTwo(finalPayableAmount - advancePaid)

  return {
    subtotal,
    extras,
    grossAmount,
    discount,
    taxableAmount,
    gstEnabled,
    gstType: gstEnabled ? gstType : null,
    gstRate,
    gstAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    finalPayableAmount,
    /* Existing callers use grandTotal as the amount actually payable. */
    grandTotal: finalPayableAmount,
    advancePaid,
    balanceDue,
  }
}

/** The frozen GST snapshot persisted alongside each bill. */
export function billGstPayload(bill = {}) {
  const totals = deriveBillTotals(bill, { useSaved: false })
  return {
    gstEnabled: totals.gstEnabled,
    gstType: totals.gstType,
    gstRate: totals.gstRate,
    taxableAmount: totals.taxableAmount,
    gstAmount: totals.gstAmount,
    cgstAmount: totals.cgstAmount,
    sgstAmount: totals.sgstAmount,
    igstAmount: totals.igstAmount,
    finalPayableAmount: totals.finalPayableAmount,
  }
}

export const getBillById = (id) => bills.find((b) => b.id === id)

export default bills
