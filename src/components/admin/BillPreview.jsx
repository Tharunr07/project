import { company } from '../../data/company'
import { GST_TYPE_INTER, deriveBillTotals, formatGstRate } from '../../data/bills'
import { formatCurrencyPrecise, formatDate, amountInWords } from '../../utils/format'

function displayOrNil(value) {
  if (value == null) return 'Nil'
  const trimmed = String(value).trim()
  return trimmed === '' ? 'Nil' : trimmed
}

export default function BillPreview({ bill }) {
  const totals = deriveBillTotals(bill)
  const gstEnabled = totals.gstEnabled
  const isInterState = totals.gstType === GST_TYPE_INTER
  const gstRate = formatGstRate(totals.gstRate)
  const halfGstRate = formatGstRate(totals.gstRate / 2)
  const sellerGstin = String(bill.sellerGstin ?? '').trim()
  const customerGstin = String(bill.customerGstin ?? '').trim()
  const billNumber = bill.billNumber ?? bill.id
  // A voided invoice must never look like a valid tax invoice when printed
  // or downloaded — cancellations are stamped VOID with the recorded reason.
  const isVoided = bill.status === 'Cancelled'
  const voidReason = String(bill.voidReason ?? '').trim()
  const voidedDate = bill.voidedAt?.toDate
    ? bill.voidedAt.toDate()
    : bill.voidedAt
      ? new Date(bill.voidedAt)
      : null

  const lineItems = [
    {
      sno: 1,
      description: `${bill.packageName} — ${bill.destination}\nTravel: ${formatDate(bill.travelDate, { long: true })} · ${bill.days} day${bill.days === 1 ? '' : 's'}`,
      persons: Number(bill.travellers) || 0,
      pricePerPerson: Number(bill.pricePerPerson) || 0,
      taxable: totals.subtotal,
    },
    ...(bill.extraCharges || []).map((charge, idx) => {
      const amt = Math.max(0, Number(charge.amount) || 0)
      return {
        sno: idx + 2,
        description: `${charge.label}\nAdd-on`,
        persons: 1,
        pricePerPerson: amt,
        taxable: amt,
      }
    }),
  ]

  return (
    <article className="print-sheet mx-auto w-full max-w-4xl bg-white p-3 text-black" style={{ fontFamily: 'Arial' }}>
      <div className="border border-black">
        {/* Header — company info left ~70%, invoice meta right ~30% */}
        <header className="w-full box-border">
          <div className="grid grid-cols-[70%_30%]">
            <div className="border-r border-black p-5">
              <img src="/billlogo.png" alt="Avengers Holidays logo" className="h-16 w-auto object-contain object-left" />
              <p className="mt-1 text-[0.5625rem] font-bold tracking-[0.22em] text-black uppercase">South India Specialists</p>
              <p className="mt-3 text-xs leading-relaxed text-black">
                {company.address.line1}, {company.address.line2},<br />
                {company.address.city} – {company.address.pincode} · {company.phonePrimary}
              </p>
              {gstEnabled && sellerGstin && (
                <p className="mt-1.5 text-xs text-black">GSTIN: {sellerGstin}</p>
              )}
              <p className="mt-1.5 text-xs break-all text-black">Email ID: {company.emailGeneral}</p>
            </div>
            <div className="flex h-full flex-col text-right">
              <h1 className="border-b border-black px-5 py-3 text-2xl font-extrabold tracking-tight uppercase">
                {gstEnabled ? 'Tax Invoice' : 'Invoice'}
                {isVoided && <span style={{ color: '#b91c1c' }}> — Void</span>}
              </h1>
              <div className="flex-1">
                <table className="m-0 h-full w-full table-fixed border-collapse text-xs">
                  <tbody className="h-full">
                    <tr className="h-1/3">
                      <td className="w-[45%] border-b border-r border-black px-2 py-1.5 text-right align-middle font-bold text-black uppercase">Invoice No.</td>
                      <td className="border-b border-black px-2 py-1.5 text-right align-middle font-bold break-all text-black">{billNumber}</td>
                    </tr>
                    <tr className="h-1/3">
                      <td className="w-[45%] border-b border-r border-black px-2 py-1.5 text-right align-middle font-bold text-black uppercase">Invoice Date</td>
                      <td className="border-b border-black px-2 py-1.5 text-right align-middle font-bold text-black">{formatDate(bill.date, { long: true })}</td>
                    </tr>
                    <tr className="h-1/3">
                      <td className="w-[45%] border-r border-black px-2 py-1.5 text-right align-middle font-bold text-black uppercase">Work Order / Ref</td>
                      <td className="px-2 py-1.5 text-right align-middle font-bold break-all text-black">{bill.tripId || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </header>

        {isVoided && (
          <section
            className="border-t-4 px-5 py-3 text-center"
            style={{ borderColor: '#b91c1c', backgroundColor: '#fef2f2' }}
          >
            <p
              className="text-base font-extrabold tracking-[0.2em] uppercase"
              style={{ color: '#b91c1c' }}
            >
              Void — this invoice is cancelled and must not be used for payment or tax credit
            </p>
            {voidReason && (
              <p className="mt-1 text-xs font-semibold" style={{ color: '#991b1b' }}>Reason: {voidReason}</p>
            )}
            {voidedDate && !Number.isNaN(voidedDate.getTime()) && (
              <p className="mt-0.5 text-[0.625rem] font-medium" style={{ color: '#b91c1c' }}>
                Voided on {formatDate(voidedDate.toISOString(), { long: true })}
              </p>
            )}
          </section>
        )}

        {/* Billed To */}
        <section className="w-full box-border border-t border-black p-5">
          <p className="text-[0.625rem] font-bold tracking-[0.16em] text-black uppercase">Billed To</p>
          <p className="mt-2.5 text-base font-extrabold break-words text-black">{bill.customerName}</p>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed break-words text-black">Address: {displayOrNil(bill.customerAddress)}</p>
          <p className="mt-1.5 text-xs text-black">Contact: {displayOrNil(bill.customerPhone)}</p>
          {gstEnabled && customerGstin && (
            <p className="mt-1.5 text-xs text-black">GSTIN: {customerGstin}</p>
          )}
          <p className="mt-1.5 text-xs break-all text-black">Email ID: {displayOrNil(bill.customerEmail)}</p>
        </section>

        {/* Line items */}
        <section className="w-full border-t border-black">
          <table className="w-full table-fixed border-collapse text-xs">
            <colgroup>
              <col className="w-[8%]" />
              <col className="w-[44%]" />
              <col className="w-[14%]" />
              <col className="w-[17%]" />
              <col className="w-[17%]" />
            </colgroup>
            <thead>
              <tr className="bg-sand-100">
                <th className="border-b border-r border-black px-2 py-2.5 text-center font-bold uppercase">S.No</th>
                <th className="border-b border-r border-black px-3 py-2.5 text-left font-bold uppercase">Description</th>
                <th className="border-b border-r border-black px-2 py-2.5 text-center font-bold uppercase">No of persons</th>
                <th className="border-b border-r border-black px-2 py-2.5 text-right font-bold uppercase">Price per person</th>
                <th className="border-b border-black px-3 py-2.5 text-right font-bold uppercase">Basic Value</th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, idx) => (
                <tr key={item.sno} className={idx < lineItems.length - 1 ? 'border-b border-black' : ''}>
                  <td className="border-r border-black px-2 py-2.5 text-center align-top">{item.sno}</td>
                  <td className="border-r border-black px-3 py-2.5 align-top whitespace-pre-line break-words">{item.description}</td>
                  <td className="border-r border-black px-2 py-2.5 text-center align-top tabular-nums">{item.persons}</td>
                  <td className="border-r border-black px-2 py-2.5 text-right align-top tabular-nums">{formatCurrencyPrecise(item.pricePerPerson)}</td>
                  <td className="px-3 py-2.5 text-right align-top tabular-nums">{formatCurrencyPrecise(item.taxable)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Trip Details + Calculations */}
        <section className="grid w-full grid-cols-2 items-stretch border-t border-black bg-white">
          <div className="flex h-full min-h-0 flex-col border-r border-black bg-white p-3">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-black">Trip Details</p>
            <dl className="mt-1.5 grid min-h-0 flex-1 grid-cols-2 grid-rows-[repeat(3,1fr)] gap-x-4 text-black">
              {[
                [
                  { label: 'Destination', value: bill.destination },
                  { label: 'Package', value: bill.packageName },
                ],
                [
                  { label: 'Travel Date', value: formatDate(bill.travelDate, { long: true }) },
                  { label: 'Duration', value: `${bill.days} day${bill.days === 1 ? '' : 's'}` },
                ],
                [
                  { label: 'Travellers', value: `${bill.travellers} pax` },
                  { label: 'Group Type', value: bill.groupType },
                ],
              ].flatMap((row, rowIndex) =>
                row.map((item) => (
                  <div key={`${rowIndex}-${item.label}`} className="flex min-h-0 min-w-0 flex-col justify-center break-words">
                    <dt className="text-[0.625rem] font-normal uppercase tracking-wide text-black">{item.label}</dt>
                    <dd className="mt-0.5 text-xs font-bold leading-snug text-black">{item.value}</dd>
                  </div>
                ))
              )}
            </dl>
          </div>
          <div className="bg-white p-3">
            <dl className="space-y-1 text-xs text-black">
              <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">SUBTOTAL</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.grossAmount)}</dd></div>
              {totals.discount > 0 && (
                <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">DISCOUNT</dt><dd className="shrink-0 text-right font-semibold tabular-nums text-black">− {formatCurrencyPrecise(totals.discount)}</dd></div>
              )}
              {gstEnabled ? (
                <>
                  <div className="flex items-baseline justify-between gap-3 border-t border-black pt-1.5"><dt className="font-medium">TAXABLE AMOUNT</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.taxableAmount)}</dd></div>
                  <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">GST RATE</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{gstRate}%</dd></div>
                  {isInterState ? (
                    <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">IGST @ {gstRate}%</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.igstAmount)}</dd></div>
                  ) : (
                    <>
                      <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">CGST @ {halfGstRate}%</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.cgstAmount)}</dd></div>
                      <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">SGST @ {halfGstRate}%</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.sgstAmount)}</dd></div>
                    </>
                  )}
                  <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">TOTAL GST</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.gstAmount)}</dd></div>
                  <div className="flex items-baseline justify-between gap-3 border-t border-black pt-1.5 font-bold">
                    <dt>FINAL PAYABLE AMOUNT</dt><dd className="shrink-0 text-right tabular-nums">{formatCurrencyPrecise(totals.finalPayableAmount)}</dd>
                  </div>
                </>
              ) : (
                <div className="flex items-baseline justify-between gap-3 border-t border-black pt-1.5 font-bold">
                  <dt>FINAL AMOUNT</dt><dd className="shrink-0 text-right tabular-nums">{formatCurrencyPrecise(totals.finalPayableAmount)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3"><dt className="font-medium">ADVANCE RECEIVED ({bill.paymentMode})</dt><dd className="shrink-0 text-right font-semibold tabular-nums">{formatCurrencyPrecise(totals.advancePaid)}</dd></div>
              <div className="flex items-baseline justify-between gap-3 border-t border-black pt-1.5 font-bold">
                <dt>{totals.balanceDue <= 0 ? 'BALANCE SETTLED' : 'BALANCE DUE'}</dt>
                <dd className="shrink-0 text-right tabular-nums">{formatCurrencyPrecise(Math.max(totals.balanceDue, 0))}</dd>
              </div>
            </dl>
            <p className="mt-1.5 text-[0.5625rem] font-medium leading-snug text-black">{amountInWords(totals.finalPayableAmount)}</p>
          </div>
        </section>

        {/* Bank Details + Signature */}
        <section className="grid w-full grid-cols-2 border-t border-black">
          <div className="border-r border-black p-3">
            <p className="text-[0.625rem] font-bold tracking-[0.16em] text-black uppercase">Bank Details</p>
            <dl className="mt-2 grid grid-cols-[max-content_min-content_1fr] gap-x-2 gap-y-1 text-xs font-normal text-black">
              <dt>Account Name</dt>
              <span aria-hidden="true">:</span>
              <dd className="min-w-0 break-words">{company.bank.accountHolder}</dd>

              <dt>Account Number</dt>
              <span aria-hidden="true">:</span>
              <dd className="min-w-0 break-all">{company.bank.accountNumber}</dd>

              <dt>Account Type</dt>
              <span aria-hidden="true">:</span>
              <dd className="min-w-0">{company.bank.accountType}</dd>

              <dt>IFSC Code</dt>
              <span aria-hidden="true">:</span>
              <dd className="min-w-0 break-all">{company.bank.ifsc}</dd>

              <dt>Branch</dt>
              <span aria-hidden="true">:</span>
              <dd className="min-w-0 break-words">{company.bank.branch}</dd>
            </dl>
          </div>
          <div className="flex flex-col p-3 text-right text-black">
            <p className="text-sm font-bold">For AVENGERS HOLIDAYS</p>
            <div className="h-24" aria-hidden="true" />
            <div className="ml-auto w-44 border-t border-black" />
            <p className="mt-1 text-xs font-normal">Authorized Signature</p>
          </div>
        </section>

        {/* Payment + notes */}
        {(bill.paymentRef || bill.notes) && (
          <section className="border-t border-black p-3 text-xs">
            {bill.paymentRef && (
              <p className="break-words"><span className="font-bold text-black uppercase">Payment: </span>{bill.paymentMode} · {bill.paymentRef}</p>
            )}
            {bill.notes && (
              <p className="mt-1 break-words"><span className="font-bold text-black uppercase">Notes: </span>{bill.notes}</p>
            )}
          </section>
        )}

        <footer className="border-t border-black px-5 py-2 text-center text-[0.625rem] text-black">
          <p className="text-xs font-bold text-black">Thank you for choosing Avengers Holidays!</p>
          <p className="mt-0.5">{company.legalName} · {company.emailGeneral} · {company.phoneSecondary}</p>
          <p className="mt-0.5">This is a computer-generated invoice. Prices agreed at booking are independent of later package revisions.</p>
        </footer>
      </div>
    </article>
  )
}
