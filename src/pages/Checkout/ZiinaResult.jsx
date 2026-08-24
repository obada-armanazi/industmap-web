import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import ziinaLogo from '../../assets/logo/ziina-logo.png'
import './ZiinaResult.css'

const RESULTS = {
  success: {
    tone: 'success',
    symbol: '✓',
    title: 'تم الدفع بنجاح',
    message: 'شكرًا لك. استلمنا نتيجة الدفع عبر Ziina وسيتم تأكيد اشتراكك من النظام.',
  },
  cancelled: {
    tone: 'cancelled',
    symbol: '–',
    title: 'تم إلغاء عملية الدفع',
    message: 'لم يتم خصم المبلغ. يمكنك العودة إلى صفحة الدفع والمحاولة من جديد وقتما تريد.',
  },
  failed: {
    tone: 'failed',
    symbol: '!',
    title: 'لم تكتمل عملية الدفع',
    message: 'تعذّر إتمام الدفع عبر Ziina. تحقق من بيانات الدفع أو جرّب مرة أخرى.',
  },
}

const ZiinaResult = () => {
  const { status } = useParams()
  const [searchParams] = useSearchParams()
  const result = RESULTS[status] ?? RESULTS.failed
  const paymentIntentId = searchParams.get('payment_intent_id')
  const checkoutUrl = searchParams.get('checkout') || '/account/subscription'
  const invoice = useMemo(() => {
    if (status !== 'success') return null
    try {
      return JSON.parse(sessionStorage.getItem('ziina_pending_invoice'))
    } catch {
      return null
    }
  }, [status])

  const downloadInvoice = () => {
    if (!invoice) return
    const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char])
    const invoiceNumber = paymentIntentId || `ZIINA-${Date.now()}`
    const rows = [
      ['رقم العملية', invoiceNumber],
      ['التاريخ', new Date(invoice.createdAt).toLocaleDateString('ar-AE')],
      ['العميل', invoice.customerName],
      ...(invoice.company ? [['المنشأة', invoice.company]] : []),
      ['البريد الإلكتروني', invoice.email],
      ['الهاتف', invoice.phone || '—'],
      ['العنوان', invoice.address],
      ['الاشتراك', invoice.subscriptionName],
      ['دورة الفوترة', invoice.billingLabel],
      ['قيمة الاشتراك', `$${Number(invoice.subtotalUsd).toFixed(2)}`],
      ['رسوم Ziina (2.75%)', `$${Number(invoice.ziinaFeeUsd).toFixed(2)}`],
      ['الإجمالي بالدولار', `$${Number(invoice.totalUsd).toFixed(2)}`],
      ['الإجمالي المدفوع', `${Number(invoice.totalAed).toFixed(2)} AED`],
    ]
    const popup = window.open('', '_blank', 'width=860,height=900')
    if (!popup) return
    popup.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>فاتورة ${safe(invoiceNumber)}</title><style>
      @page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;color:#17303a;font-family:Arial,"Segoe UI",sans-serif}.invoice{border:1px solid #dce4e8;border-radius:18px;overflow:hidden}.head{padding:28px;background:linear-gradient(135deg,#172f3a,#6c3cff);color:#fff}.head h1{margin:0 0 8px;font-size:28px}.head p{margin:0;opacity:.85}.body{padding:26px}table{width:100%;border-collapse:collapse}td{padding:11px 8px;border-bottom:1px solid #edf1f3}td:first-child{color:#667780}td:last-child{text-align:left;font-weight:700;direction:ltr}.total{display:flex;justify-content:space-between;align-items:center;margin-top:24px;padding:20px;border-radius:12px;background:#f3f0ff}.total strong{color:#6034df;font-size:25px}.foot{padding:0 26px 26px;color:#7b8a91;font-size:12px;text-align:center}</style></head><body><article class="invoice"><header class="head"><h1>فاتورة دفع</h1><p>INDUSTMAP · Ziina</p></header><div class="body"><table>${rows.map(([label, value]) => `<tr><td>${safe(label)}</td><td>${safe(value)}</td></tr>`).join('')}</table><div class="total"><span>الإجمالي المدفوع</span><strong>${Number(invoice.totalAed).toFixed(2)} AED</strong></div></div><footer class="foot">فاتورة إلكترونية لعملية الدفع عبر Ziina</footer></article></body></html>`)
    popup.document.close()
    popup.addEventListener('load', () => popup.print(), { once: true })
  }

  return (
    <div className="ziina-result-page" dir="rtl">
      <SiteHeader />
      <main className="ziina-result-page__main">
        <div className="ziina-result-page__glow ziina-result-page__glow--one" aria-hidden="true" />
        <div className="ziina-result-page__glow ziina-result-page__glow--two" aria-hidden="true" />
        <div className="ziina-result-page__grid" aria-hidden="true" />
        <section className={`ziina-result ziina-result--${result.tone}`}>
          <img src={ziinaLogo} alt="Ziina" className="ziina-result__logo" />
          <span className="ziina-result__symbol" aria-hidden="true">{result.symbol}</span>
          <h1>{result.title}</h1>
          <p>{result.message}</p>
          {paymentIntentId && (
            <div className="ziina-result__reference">
              <span>رقم عملية Ziina</span>
              <code dir="ltr">{paymentIntentId}</code>
            </div>
          )}
          <div className="ziina-result__actions">
            {status === 'success' && invoice && <button type="button" className="ziina-result__button ziina-result__button--primary" onClick={downloadInvoice}>تنزيل الفاتورة PDF</button>}
            {status !== 'success' && <Link className="ziina-result__button ziina-result__button--primary" to={checkoutUrl}>إعادة المحاولة</Link>}
            <Link className="ziina-result__button" to={status === 'success' ? '/account/subscription' : '/home'}>
              {status === 'success' ? 'عرض اشتراكي' : 'العودة للرئيسية'}
            </Link>
          </div>
          <small>تتم مطابقة حالة الدفع النهائية آليًا مع Ziina لحماية العملية.</small>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

export default ZiinaResult
