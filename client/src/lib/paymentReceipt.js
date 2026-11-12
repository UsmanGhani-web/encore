const htmlEscapes = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => htmlEscapes[character])
}

function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(amount || 0))
  } catch {
    return `${currency || 'USD'} ${Number(amount || 0).toFixed(2)}`
  }
}

function formatDate(value) {
  if (!value) return 'Not available'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString()
}

export function buildPaymentReceiptHtml(payment) {
  const currency = payment.currency || 'USD'
  const itemName = payment.description || payment.event?.title || 'Encore event payment'
  const transactionId = payment.transactionId || payment._id || 'Demo transaction'
  const refund = payment.refund
  const refundRows = refund
    ? `<tr><th>Refund amount</th><td>${escapeHtml(formatMoney(refund.amount, currency))}</td></tr>
       <tr><th>30% deduction</th><td>${escapeHtml(formatMoney(refund.deduction, currency))}</td></tr>
       <tr><th>Refund status</th><td>Simulated ${escapeHtml(refund.status || 'completed')}</td></tr>
       <tr><th>Refund date</th><td>${escapeHtml(formatDate(refund.processedAt))}</td></tr>`
    : ''

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Encore payment receipt</title>
    <style>
      body{margin:0;padding:32px;background:#eef1f3;color:#1e252b;font:15px/1.5 Arial,sans-serif}
      main{max-width:620px;margin:0 auto;padding:32px;background:#fdfbf6;border:1px solid #dbe1e5}
      h1{margin:0;color:#0f5a6e;font-size:22px;letter-spacing:.12em}
      p{margin:8px 0 20px;color:#58636c}
      table{width:100%;border-collapse:collapse}
      th,td{padding:12px 0;border-top:1px dashed #c8d0d5;text-align:left;vertical-align:top}
      th{width:38%;color:#66727a;font-weight:600}
      td{text-align:right;overflow-wrap:anywhere}
      .total{font-size:18px;font-weight:700;color:#0f5a6e}
      .notice{margin-top:24px;padding:12px;background:#f5f7f8;color:#56636c;font-size:12px}
      @media print{body{padding:0;background:#fdfbf6}main{border:0}}
    </style>
  </head>
  <body>
    <main>
      <h1>ENCORE</h1>
      <p>Payment receipt · Demo checkout</p>
      <table>
        <tr><th>Transaction ID</th><td>${escapeHtml(transactionId)}</td></tr>
        <tr><th>Event or booking</th><td>${escapeHtml(itemName)}</td></tr>
        <tr><th>Payment date</th><td>${escapeHtml(formatDate(payment.paidAt || payment.createdAt))}</td></tr>
        <tr><th>Payment method</th><td>${escapeHtml(payment.method || 'Demo checkout')} (simulated)</td></tr>
        <tr><th>Payment status</th><td>${escapeHtml(payment.status || 'completed')}</td></tr>
        <tr><th>Original total</th><td class="total">${escapeHtml(formatMoney(payment.amount, currency))}</td></tr>
        ${refundRows}
      </table>
      <div class="notice">This is a receipt for Encore's simulated checkout. It is not proof of a bank or card transaction.</div>
    </main>
  </body>
</html>`
}

export function downloadPaymentReceipt(payment) {
  const safeId = String(payment.transactionId || payment._id || 'receipt').replace(/[^a-z0-9_-]/gi, '-')
  const blob = new Blob([buildPaymentReceiptHtml(payment)], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `encore-receipt-${safeId}.html`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
