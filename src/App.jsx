import { useMemo, useRef, useState } from 'react'

const STORAGE_KEY = 'marula-siddeshwara-billing-v1'
const PRODUCT_DEFAULTS = [
  ['Milk', 'L'],
  ['Water Can', 'Cans'],
  ['Sugar', 'kg'],
  ['Rice', 'kg'],
  ['Oil', 'L'],
  ['Curd', 'kg'],
  ['Bread', 'Nos.'],
  ['Eggs', 'Nos.'],
  ['Tea Powder', 'kg'],
  ['Coffee Powder', 'kg'],
  ['Biscuits', 'Nos.'],
]
const UNITS = ['L', 'Cans', 'kg', 'Nos.', 'g', 'ml', 'Packets', 'Boxes', 'Dozens']
const UNIT_OPTIONS = [...UNITS, 'Other']
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 })

function localDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '—'
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', options)
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function starterProducts() {
  return [...PRODUCT_DEFAULTS.map(([name, unit]) => ({ name, unit })), { name: 'Other', unit: 'Nos.' }]
}

function readStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.products)) {
      return { entries: [], products: starterProducts() }
    }
    return {
      entries: parsed.entries.filter(isValidEntry),
      products: mergeProducts(starterProducts(), parsed.products),
    }
  } catch {
    return { entries: [], products: starterProducts() }
  }
}

function isValidEntry(entry) {
  if (!entry || typeof entry.id !== 'string' || typeof entry.date !== 'string' ||
    typeof entry.product !== 'string' || typeof entry.unit !== 'string') return false
  const parsedDate = new Date(`${entry.date}T12:00:00`)
  const quantity = Number(entry.quantity)
  const amount = Number(entry.amount)
  return /^\d{4}-\d{2}-\d{2}$/.test(entry.date) && localDate(parsedDate) === entry.date &&
    entry.product.trim().length > 0 && entry.unit.trim().length > 0 &&
    Number.isFinite(quantity) && quantity > 0 && Number.isFinite(amount) && amount >= 0
}

function mergeProducts(first, second) {
  const result = [...first]
  const keys = new Set(result.map((product) => product.name.trim().toLowerCase()))
  for (const product of second || []) {
    if (!product || typeof product.name !== 'string' || typeof product.unit !== 'string') continue
    const name = product.name.trim()
    const key = name.toLowerCase()
    if (name && !keys.has(key)) {
      result.push({ name, unit: product.unit })
      keys.add(key)
    }
  }
  return result
}

function writeStore(entries, products) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, entries, products }))
}

function Icon({ name, className = 'h-5 w-5' }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    receipt: <><path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M4 17v4h16v-4" /></>,
    edit: <><path d="m4 16-.8 4.8L8 20l11-11-4-4z" /><path d="m13.5 6.5 4 4" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 14h11l1-14M9 7V4h6v3" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    shop: <><path d="M3 10v11h18V10M2 10l2-7h16l2 7" /><path d="M2 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 21v-6h6v6" /></>,
  }
  return <svg {...common}>{paths[name] || null}</svg>
}

function Card({ children, className = '' }) {
  return <section className={`rounded-2xl border border-line bg-white shadow-card ${className}`}>{children}</section>
}

function Field({ label, hint, children, className = '' }) {
  return <label className={`block min-w-0 ${className}`}>
    <span className="mb-2 block text-sm font-semibold text-ink">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
  </label>
}

function SectionHeading({ eyebrow, title, description, icon }) {
  return <div className="mb-5 flex items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon name={icon} /></div>
    <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-brand-600">{eyebrow}</p><h2 className="mt-1 text-lg font-bold text-ink">{title}</h2>{description && <p className="mt-1 text-sm text-muted">{description}</p>}</div>
  </div>
}

function sumAmount(entries) {
  return entries.reduce((sum, entry) => sum + Number(entry.amount || 0), 0)
}

function quantitySummary(entries) {
  const totals = new Map()
  for (const entry of entries) totals.set(entry.unit, (totals.get(entry.unit) || 0) + Number(entry.quantity))
  return [...totals.entries()].map(([unit, quantity]) => `${Number(quantity.toFixed(3))} ${unit}`).join(' · ') || '—'
}

function groupEntries(entries) {
  const groups = new Map()
  for (const entry of entries) {
    const product = entry.product.trim()
    const unit = entry.unit.trim()
    const key = `${product.toLocaleLowerCase()}\u0000${unit.toLocaleLowerCase()}`
    const existing = groups.get(key)
    if (existing) {
      existing.quantity += Number(entry.quantity)
    } else {
      groups.set(key, { product, unit, quantity: Number(entry.quantity) })
    }
  }
  return [...groups.values()].map((group) => ({
    ...group,
    quantity: Number(group.quantity.toFixed(3)),
  }))
}

function buildDailySummaries(entries) {
  const byDate = new Map()
  for (const entry of entries) {
    const dayEntries = byDate.get(entry.date) || []
    dayEntries.push(entry)
    byDate.set(entry.date, dayEntries)
  }

  return [...byDate.entries()].sort(([dateA], [dateB]) => dateA.localeCompare(dateB)).map(([date, dayEntries]) => {
    const groups = groupEntries(dayEntries)
    const productCounts = new Map()
    for (const group of groups) {
      const key = group.product.toLocaleLowerCase()
      productCounts.set(key, (productCounts.get(key) || 0) + 1)
    }
    return {
      date,
      groups,
      products: groups.map((group) => productCounts.get(group.product.toLocaleLowerCase()) > 1 ? `${group.product} (${group.unit})` : group.product).join('\n'),
      quantities: groups.map((group) => `${String(Number(group.quantity.toFixed(3)))} ${group.unit}`).join('\n'),
      amount: sumAmount(dayEntries),
    }
  })
}

function formatTime(entry) {
  const value = new Date(entry.createdAt || `${entry.date}T12:00:00`)
  return Number.isNaN(value.getTime()) ? '—' : value.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

function formatDateForPdf(date) {
  return formatDate(date, { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatAmountForPdf(value) {
  return `INR ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`
}

function App() {
  const initial = useMemo(readStore, [])
  const today = localDate()
  const [entries, setEntries] = useState(initial.entries)
  const [products, setProducts] = useState(initial.products)
  const [selectedDate, setSelectedDate] = useState(today)
  const [productChoice, setProductChoice] = useState('Milk')
  const [otherName, setOtherName] = useState('')
  const [unit, setUnit] = useState('L')
  const [customUnit, setCustomUnit] = useState('')
  const [quantity, setQuantity] = useState('')
  const [amount, setAmount] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState(null)
  const [invoiceMode, setInvoiceMode] = useState('single')
  const [invoiceDate, setInvoiceDate] = useState(today)
  const [rangeStart, setRangeStart] = useState(today)
  const [rangeEnd, setRangeEnd] = useState(today)
  const [showProductForm, setShowProductForm] = useState(false)
  const [newProductName, setNewProductName] = useState('')
  const [newProductUnit, setNewProductUnit] = useState('Nos.')
  const importInput = useRef(null)
  const noticeTimer = useRef(null)

  const isOther = productChoice === 'Other'
  const displayedProduct = isOther ? otherName.trim() : productChoice
  const selectedEntries = useMemo(() => entries.filter((entry) => entry.date === selectedDate).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [entries, selectedDate])
  const todayEntries = useMemo(() => entries.filter((entry) => entry.date === today), [entries, today])
  const selectedSales = sumAmount(selectedEntries)
  const todaySales = sumAmount(todayEntries)

  function announce(type, text) {
    setNotice({ type, text })
    window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4200)
  }

  function persist(nextEntries, nextProducts = products) {
    try {
      writeStore(nextEntries, nextProducts)
      setEntries(nextEntries)
      setProducts(nextProducts)
      return true
    } catch {
      announce('error', 'Could not save to this browser. Check available storage and try again.')
      return false
    }
  }

  function clearEntryForm() {
    setProductChoice('Milk')
    setOtherName('')
    setUnit('L')
    setCustomUnit('')
    setQuantity('')
    setAmount('')
    setEditingId(null)
  }

  function handleProductChange(value) {
    setProductChoice(value)
    setOtherName('')
    setUnit(products.find((product) => product.name === value)?.unit || 'Nos.')
    setCustomUnit('')
  }

  function saveEntry(event) {
    event.preventDefault()
    const cleanProduct = displayedProduct
    const resolvedUnit = unit === 'Other' ? customUnit.trim() : unit.trim()
    const parsedQuantity = Number(quantity)
    const parsedAmount = Number(amount)
    if (!selectedDate) return announce('error', 'Choose a date for this entry.')
    if (!cleanProduct) return announce('error', 'Enter a product name before saving.')
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) return announce('error', 'Quantity must be greater than zero.')
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) return announce('error', 'Enter a valid amount in rupees.')
    if (!resolvedUnit) return announce('error', 'Enter a measurement unit.')

    const existing = editingId ? entries.find((entry) => entry.id === editingId) : null
    const record = {
      id: editingId || makeId(),
      date: selectedDate,
      product: cleanProduct,
      quantity: parsedQuantity,
      unit: resolvedUnit,
      amount: parsedAmount,
      createdAt: existing?.createdAt || new Date().toISOString(),
    }
    const nextEntries = editingId ? entries.map((entry) => entry.id === editingId ? record : entry) : [...entries, record]
    if (!persist(nextEntries)) return
    announce('success', editingId ? 'Entry updated.' : `${cleanProduct} entry saved.`)
    clearEntryForm()
  }

  function editEntry(entry) {
    setSelectedDate(entry.date)
    const exists = products.find((product) => product.name.toLowerCase() === entry.product.toLowerCase())
    setProductChoice(exists ? exists.name : 'Other')
    setOtherName(exists ? '' : entry.product)
    setUnit(UNITS.includes(entry.unit) ? entry.unit : 'Other')
    setCustomUnit(UNITS.includes(entry.unit) ? '' : entry.unit)
    setQuantity(String(entry.quantity))
    setAmount(String(entry.amount))
    setEditingId(entry.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deleteEntry(entry) {
    if (!window.confirm(`Delete the ${entry.product} entry for ${formatDate(entry.date)}?`)) return
    const nextEntries = entries.filter((item) => item.id !== entry.id)
    if (persist(nextEntries)) announce('success', 'Entry deleted.')
    if (editingId === entry.id) clearEntryForm()
  }

  function addProduct() {
    const cleanName = newProductName.trim()
    if (!cleanName) return announce('error', 'Enter a product name.')
    if (products.some((product) => product.name.toLowerCase() === cleanName.toLowerCase())) return announce('error', 'That product is already in the list.')
    const nextProducts = [...products, { name: cleanName, unit: newProductUnit }]
    if (!persist(entries, nextProducts)) return
    setProductChoice(cleanName)
    setUnit(newProductUnit)
    setCustomUnit('')
    setShowProductForm(false)
    setNewProductName('')
    announce('success', `${cleanName} added to products.`)
  }

  function downloadBackup() {
    const payload = { format: 'marula-siddeshwara-billing-backup', version: 1, exportedAt: new Date().toISOString(), entries, products }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Marula_Siddeshwara_Backup_${localDate()}.json`
    link.click()
    URL.revokeObjectURL(url)
    announce('success', 'Backup downloaded.')
  }

  async function importBackup(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.products)) throw new Error('format')
      if (!parsed.entries.every(isValidEntry)) throw new Error('entries')
      const knownIds = new Set(entries.map((entry) => entry.id))
      const importedEntries = parsed.entries.filter((entry) => {
        if (knownIds.has(entry.id)) return false
        knownIds.add(entry.id)
        return true
      }).map((entry) => ({ ...entry, quantity: Number(entry.quantity), amount: Number(entry.amount), createdAt: entry.createdAt || `${entry.date}T12:00:00` }))
      const nextEntries = [...entries, ...importedEntries]
      const nextProducts = mergeProducts(products, parsed.products)
      if (!persist(nextEntries, nextProducts)) return
      announce('success', `Backup imported. Added ${importedEntries.length} new ${importedEntries.length === 1 ? 'entry' : 'entries'}.`)
    } catch {
      announce('error', 'This file is not a valid Marula billing backup.')
    }
  }

  async function makeInvoice() {
    let periodEntries
    let periodLabel
    let filenamePeriod
    if (invoiceMode === 'single') {
      if (!invoiceDate) return announce('error', 'Choose a date for the invoice.')
      periodEntries = entries.filter((entry) => entry.date === invoiceDate)
      periodLabel = formatDate(invoiceDate)
      filenamePeriod = invoiceDate.split('-').reverse().join('-')
    } else {
      if (!rangeStart || !rangeEnd) return announce('error', 'Choose both a start and end date.')
      if (rangeStart > rangeEnd) return announce('error', 'Start date must be on or before the end date.')
      periodEntries = entries.filter((entry) => entry.date >= rangeStart && entry.date <= rangeEnd)
      periodLabel = `${formatDate(rangeStart)} – ${formatDate(rangeEnd)}`
      filenamePeriod = `${rangeStart.split('-').reverse().join('-')}_to_${rangeEnd.split('-').reverse().join('-')}`
    }
    if (!periodEntries.length) return announce('error', 'There are no saved entries for that period.')

    let jsPDF
    let autoTable
    try {
      ;[{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
    } catch {
      return announce('error', 'PDF tools could not be loaded. Check your connection and try again.')
    }
    const dailySummaries = buildDailySummaries(periodEntries)
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    doc.setFillColor(239, 247, 244)
    doc.rect(0, 0, pageWidth, 49, 'F')
    doc.setFillColor(15, 118, 110)
    doc.roundedRect(14, 12, 12, 12, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.text('M', 20, 20.2, { align: 'center' })
    doc.setTextColor(23, 50, 77)
    doc.setFontSize(18)
    doc.text('MARULA SIDDESHWARA SHOP', 32, 18)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(83, 105, 129)
    doc.text('Daily Sales Invoice', 32, 25)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(23, 50, 77)
    doc.text('Invoice period', 14, 40)
    doc.setFont('helvetica', 'normal')
    doc.text(periodLabel, 43, 40)
    doc.setFont('helvetica', 'bold')
    doc.text('Generated', pageWidth - 61, 40)
    doc.setFont('helvetica', 'normal')
    doc.text(formatDateForPdf(localDate()), pageWidth - 14, 40, { align: 'right' })

    const tableRows = dailySummaries.map((day) => [
      formatDateForPdf(day.date),
      day.products,
      day.quantities,
      formatAmountForPdf(day.amount),
    ])
    autoTable(doc, {
      startY: 56,
      head: [['Date', 'Products sold', 'Quantity and unit', 'Daily total (INR)']],
      body: tableRows,
      theme: 'grid',
      margin: { left: 12, right: 12, bottom: 20 },
      styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 4, lineColor: [203, 224, 218], lineWidth: 0.25, textColor: [35, 55, 77], overflow: 'linebreak', valign: 'top' },
      headStyles: { fillColor: [24, 88, 82], textColor: [255, 255, 255], fontStyle: 'bold', lineColor: [24, 88, 82], minCellHeight: 11, valign: 'middle' },
      alternateRowStyles: { fillColor: [240, 248, 246] },
      columnStyles: {
        0: { cellWidth: 28, fontStyle: 'bold', fontSize: 8.5 },
        1: { cellWidth: 68, fontStyle: 'bold' },
        2: { cellWidth: 54 },
        3: { cellWidth: 36, halign: 'right', fontStyle: 'bold', textColor: [24, 88, 82] },
      },
      didDrawPage: () => {
        doc.setDrawColor(210, 228, 222)
        doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(110, 127, 146)
        doc.text('Marula Siddeshwara Shop · Sales summary', 14, pageHeight - 7)
        doc.text(`Page ${doc.internal.getNumberOfPages()}`, pageWidth - 14, pageHeight - 7, { align: 'right' })
      },
    })
    const summaryY = doc.lastAutoTable.finalY + 10
    if (summaryY > pageHeight - 27) {
      doc.addPage()
      doc.setDrawColor(210, 228, 222)
      doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(110, 127, 146)
      doc.text('Marula Siddeshwara Shop · Sales summary', 14, pageHeight - 7)
      doc.text(`Page ${doc.internal.getNumberOfPages()}`, pageWidth - 14, pageHeight - 7, { align: 'right' })
    }
    const boxY = summaryY > pageHeight - 27 ? 18 : summaryY
    doc.setFillColor(228, 242, 237)
    doc.roundedRect(14, boxY, pageWidth - 28, 17, 2.5, 2.5, 'F')
    doc.setTextColor(24, 88, 74)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(`Dates with sales: ${dailySummaries.length}`, 20, boxY + 10.5)
    doc.setFontSize(12)
    doc.text(`Grand Total: ${formatAmountForPdf(sumAmount(periodEntries))}`, pageWidth - 20, boxY + 10.5, { align: 'right' })
    doc.save(`Marula_Siddeshwara_Invoice_${filenamePeriod}.pdf`)
    announce('success', 'Your invoice PDF is ready to download.')
  }

  return <div className="min-h-screen bg-canvas text-ink">
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm"><Icon name="shop" className="h-6 w-6" /></div>
          <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-600">Billing management</p><h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">MARULA SIDDESHWARA SHOP</h1></div>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-muted shadow-card sm:self-auto"><Icon name="calendar" className="h-4 w-4 text-brand-600" /><span>Today · <strong className="font-semibold text-ink">{formatDate(today)}</strong></span></div>
      </header>

      {notice && <div role={notice.type === 'error' ? 'alert' : 'status'} className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${notice.type === 'error' ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}><span>{notice.text}</span><button className="ml-4 rounded p-1 opacity-70 hover:opacity-100" onClick={() => setNotice(null)} aria-label="Dismiss message"><Icon name="close" className="h-4 w-4" /></button></div>}

      <section aria-label="Sales overview" className="mb-6 grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-4 sm:p-5"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><span className="text-lg font-bold">₹</span></div><div><p className="text-sm text-muted">Today’s total sales</p><p className="mt-0.5 text-xl font-extrabold tabular-nums text-ink">{money.format(todaySales)}</p></div></Card>
        <Card className="flex items-center gap-4 p-4 sm:p-5"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><Icon name="receipt" /></div><div><p className="text-sm text-muted">Total entries today</p><p className="mt-0.5 text-xl font-extrabold tabular-nums text-ink">{todayEntries.length}</p></div></Card>
        <Card className="flex items-center gap-4 p-4 sm:p-5"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Icon name="calendar" /></div><div><p className="text-sm text-muted">Selected date’s sales</p><p className="mt-0.5 text-xl font-extrabold tabular-nums text-ink">{money.format(selectedSales)}</p></div></Card>
      </section>

      <div className="mb-6 grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card className="p-4 sm:p-6">
          <SectionHeading eyebrow="Daily billing" title={editingId ? 'Edit entry' : 'Add new entry'} description="Enter each sale as it happens. Your records save on this device." icon="plus" />
          <form onSubmit={saveEntry} className="space-y-4">
            <Field label="Date" hint="Choose the day this sale belongs to.">
              <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="input-control" required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[1.3fr_0.7fr]">
              <Field label="Product">
                <select value={productChoice} onChange={(event) => handleProductChange(event.target.value)} className="input-control">
                  {products.filter((product) => product.name !== 'Other').map((product) => <option key={product.name} value={product.name}>{product.name}</option>)}
                  <option value="Other">Other</option>
                </select>
              </Field>
              <div className="flex items-end"><button type="button" className="secondary-button w-full" onClick={() => setShowProductForm((show) => !show)}><Icon name={showProductForm ? 'close' : 'plus'} className="h-4 w-4" />Add product</button></div>
            </div>
            {showProductForm && <div className="grid gap-3 rounded-xl border border-brand-100 bg-brand-50/60 p-3 sm:grid-cols-[1.2fr_0.8fr_auto] sm:items-end">
              <Field label="New product"><input autoFocus value={newProductName} onChange={(event) => setNewProductName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addProduct() } }} className="input-control" placeholder="e.g. Soap" maxLength={60} /></Field>
              <Field label="Default unit"><select value={newProductUnit} onChange={(event) => setNewProductUnit(event.target.value)} className="input-control">{UNITS.map((item) => <option key={item}>{item}</option>)}</select></Field>
              <button className="primary-button px-4" type="button" onClick={addProduct}>Add</button>
            </div>}
            {isOther && <Field label="Product name"><input value={otherName} onChange={(event) => setOtherName(event.target.value)} className="input-control" placeholder="Type product name" maxLength={60} required /></Field>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Quantity" hint="You can enter decimals, for example 2.5.">
                <div className="relative"><input type="number" inputMode="decimal" min="0.001" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="input-control pr-20" placeholder="0.00" required /><span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm font-medium text-muted">{unit === 'Other' ? customUnit || 'unit' : unit}</span></div>
              </Field>
              <Field label="Unit" hint="Change the suggested unit when needed.">
                <div className="space-y-2"><select value={UNIT_OPTIONS.includes(unit) ? unit : 'Other'} onChange={(event) => { setUnit(event.target.value); setCustomUnit('') }} className="input-control">{UNIT_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select>{unit === 'Other' && <input value={customUnit} onChange={(event) => setCustomUnit(event.target.value)} className="input-control" placeholder="Type unit name" maxLength={24} required />}</div>
              </Field>
            </div>
            <Field label="Amount (₹)">
              <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-semibold text-muted">₹</span><input type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} className="input-control pl-8" placeholder="0.00" required /></div>
            </Field>
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button type="submit" className="primary-button"><Icon name={editingId ? 'edit' : 'plus'} className="h-4 w-4" />{editingId ? 'Update entry' : 'Save entry'}</button>
              {editingId && <button type="button" onClick={clearEntryForm} className="secondary-button">Cancel editing</button>}
            </div>
          </form>
        </Card>

        <Card className="p-4 sm:p-6">
          <SectionHeading eyebrow="Export sales" title="Download invoice" description="Get one readable invoice row for each date." icon="download" />
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setInvoiceMode('single')} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${invoiceMode === 'single' ? 'bg-white text-brand-700 shadow-sm' : 'text-muted hover:text-ink'}`}>Single day</button>
            <button type="button" onClick={() => setInvoiceMode('range')} className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${invoiceMode === 'range' ? 'bg-white text-brand-700 shadow-sm' : 'text-muted hover:text-ink'}`}>Date range</button>
          </div>
          {invoiceMode === 'single' ? <Field label="Invoice date"><input type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} className="input-control" /></Field> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"><Field label="Start date"><input type="date" value={rangeStart} onChange={(event) => setRangeStart(event.target.value)} className="input-control" /></Field><Field label="End date"><input type="date" value={rangeEnd} onChange={(event) => setRangeEnd(event.target.value)} className="input-control" /></Field></div>}
          <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/70 p-3.5 text-sm text-brand-800"><p className="font-semibold">Date-wise sales summary</p><p className="mt-1 leading-relaxed text-brand-700">Each date gets one row with that day’s products, quantities, and sales total. Dates in a range stay separate.</p></div>
          <button type="button" onClick={makeInvoice} className="primary-button mt-5 w-full"><Icon name="download" className="h-4 w-4" />Download PDF invoice</button>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div><p className="text-xs font-bold uppercase tracking-[0.13em] text-brand-600">Daily sales records</p><h2 className="mt-1 text-lg font-bold text-ink">Entries for {formatDate(selectedDate)}</h2><p className="mt-1 text-sm text-muted">{selectedEntries.length} {selectedEntries.length === 1 ? 'entry' : 'entries'} <span className="px-1.5 text-slate-300">·</span> Quantity: {quantitySummary(selectedEntries)}</p></div>
          <Field label="View another date" className="w-full sm:w-52"><input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="input-control" /></Field>
        </div>
        <div className="table-scroll">
          <table className="min-w-[700px] w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted"><tr><th className="px-5 py-3.5 font-semibold">Time</th><th className="px-5 py-3.5 font-semibold">Product</th><th className="px-5 py-3.5 text-right font-semibold">Quantity</th><th className="px-5 py-3.5 font-semibold">Unit</th><th className="px-5 py-3.5 text-right font-semibold">Amount</th><th className="px-5 py-3.5 text-right font-semibold">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {selectedEntries.map((entry) => <tr key={entry.id} className="hover:bg-slate-50/70"><td className="whitespace-nowrap px-5 py-4 text-muted">{formatTime(entry)}</td><td className="px-5 py-4 font-semibold text-ink">{entry.product}</td><td className="whitespace-nowrap px-5 py-4 text-right tabular-nums">{entry.quantity}</td><td className="px-5 py-4 text-muted">{entry.unit}</td><td className="whitespace-nowrap px-5 py-4 text-right font-semibold tabular-nums text-ink">{money.format(entry.amount)}</td><td className="px-5 py-3"><div className="flex justify-end gap-1"><button type="button" onClick={() => editEntry(entry)} className="icon-button text-brand-700 hover:bg-brand-50" aria-label={`Edit ${entry.product}`} title="Edit entry"><Icon name="edit" className="h-4 w-4" /></button><button type="button" onClick={() => deleteEntry(entry)} className="icon-button text-rose-700 hover:bg-rose-50" aria-label={`Delete ${entry.product}`} title="Delete entry"><Icon name="trash" className="h-4 w-4" /></button></div></td></tr>)}
              {!selectedEntries.length && <tr><td colSpan="6" className="px-5 py-12 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-muted"><Icon name="receipt" /></div><p className="mt-3 font-semibold text-ink">No entries for this date</p><p className="mt-1 text-sm text-muted">Add a sale above to start your daily record.</p></td></tr>}
            </tbody>
            {selectedEntries.length > 0 && <tfoot className="border-t border-line bg-slate-50"><tr><td colSpan="4" className="px-5 py-4 font-bold text-ink">Daily total <span className="ml-2 font-normal text-muted">{selectedEntries.length} entries</span></td><td className="px-5 py-4 text-right font-extrabold tabular-nums text-brand-700">{money.format(selectedSales)}</td><td /></tr></tfoot>}
          </table>
        </div>
      </Card>

      <Card className="mt-5 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon name="file" /></div><div><h2 className="font-bold text-ink">Your data stays on this device</h2><p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">Entries are stored in this browser and are not synced to other devices. Export a JSON backup regularly to keep a copy.</p></div></div>
          <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={downloadBackup} className="secondary-button"><Icon name="download" className="h-4 w-4" />Export backup</button><button type="button" onClick={() => importInput.current?.click()} className="secondary-button"><Icon name="file" className="h-4 w-4" />Import backup</button><input ref={importInput} type="file" accept=".json,application/json" className="hidden" onChange={importBackup} /></div>
        </div>
      </Card>
      <footer className="pt-6 text-center text-xs text-slate-400">MARULA SIDDESHWARA SHOP · Billing Management</footer>
    </div>
  </div>
}

export default App
