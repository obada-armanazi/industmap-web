import paymeraLogo from '../../assets/logo/paymera-logo.jpg'
import './PaymentCard.css'

/**
 * بطاقة دفع تفاعلية ثلاثية الأبعاد.
 *
 * البيانات بتنعرض live أثناء الكتابة، والبطاقة بتنقلب على ظهرها لما ينفتح حقل الـ CVV.
 * الحالات (state) بتنتحكم من برا عبر prop اسمه `status`:
 *   idle | editing | showingBack | processing | success | failed
 *
 * ملاحظة: المكوّن للعرض فقط — ما بيخزّن ولا بيرسل أي بيانات بطاقة.
 */

/* ===== شعارات الشبكات (بنفس أسلوب البطاقات الحقيقية) ===== */

const VisaMark = () => (
  <span className="pcard__brand pcard__brand--visa">VISA</span>
)

const MastercardMark = () => (
  <span className="pcard__brand pcard__brand--mc">
    <svg width="52" height="32" viewBox="0 0 52 32" aria-hidden="true">
      <circle cx="20" cy="16" r="12" fill="#EB001B" />
      <circle cx="32" cy="16" r="12" fill="#F79E1B" fillOpacity="0.88" />
    </svg>
  </span>
)

const AmexMark = () => <span className="pcard__brand pcard__brand--amex">AMEX</span>

const UnionPayMark = () => <span className="pcard__brand pcard__brand--up">UnionPay</span>

const NETWORK_MARKS = {
  visa: VisaMark,
  mastercard: MastercardMark,
  amex: AmexMark,
  unionpay: UnionPayMark,
}

/* أيقونة الدفع اللاتلامسي */
const ContactlessMark = () => (
  <svg className="pcard__contactless" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8.5 6.5a8 8 0 010 11" />
    <path d="M12 4a11.5 11.5 0 010 16" />
    <path d="M5.2 9a4.6 4.6 0 010 6" />
  </svg>
)

// كشف شبكة البطاقة من أول الأرقام
export const detectNetwork = (rawNumber) => {
  const n = (rawNumber || '').replace(/\D/g, '')
  if (/^4/.test(n)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mastercard'
  if (/^3[47]/.test(n)) return 'amex'
  if (/^62/.test(n)) return 'unionpay'
  return null
}

// تنسيق الرقم لمجموعات من 4 (أو نمط Amex 4-6-5)
export const formatCardNumber = (raw, network) => {
  const n = (raw || '').replace(/\D/g, '')
  if (network === 'amex') {
    return n.replace(/(\d{1,4})(\d{1,6})?(\d{1,5})?/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' '))
  }
  return n.replace(/(.{4})/g, '$1 ').trim()
}

/* الشريحة — نفس شريحة الموكاب (تدرج ذهبي + شبكة خطوط) */
const CardChip = () => <div className="pcard__chip" aria-hidden="true" />

const SuccessCheck = () => (
  <svg className="pcard__result-icon" viewBox="0 0 52 52" aria-hidden="true">
    <circle className="pcard__result-circle" cx="26" cy="26" r="24" />
    <path className="pcard__result-check" d="M15 27l8 8 15-16" />
  </svg>
)

const FailIcon = () => (
  <svg className="pcard__result-icon pcard__result-icon--fail" viewBox="0 0 52 52" aria-hidden="true">
    <circle className="pcard__result-circle" cx="26" cy="26" r="24" />
    <path className="pcard__result-check" d="M18 18l16 16M34 18L18 34" />
  </svg>
)

const PaymentCard = ({
  number = '',
  name = '',
  expiry = '',
  cvv = '',
  focused = null, // number | name | expiry | cvv
  status = 'idle',
  maskNumber = false,
  brand = 'industmap', // industmap | paymera
  cvvLabel = 'CVV',
}) => {
  const network = detectNetwork(number)
  const NetworkMark = network ? NETWORK_MARKS[network] : null
  const isBack = status === 'showingBack'
  const isBusy = status === 'processing'
  const isDone = status === 'success' || status === 'failed'

  // أثناء المعالجة/النتيجة ما منعرض تظليل الحقول
  const hl = (field) => (!isBusy && !isDone && focused === field ? ' is-focused' : '')

  const digits = (number || '').replace(/\D/g, '')
  const displayNumber = maskNumber && digits.length > 4
    ? formatCardNumber('•'.repeat(digits.length - 4).replace(/./g, '0').slice(0, digits.length - 4) + digits.slice(-4), network)
        .replace(/0/g, '•')
    : formatCardNumber(number, network)

  const isPaymera = brand === 'paymera'

  return (
    <div className={`pcard pcard--${status} pcard--brand-${brand}`}>
      <div className="pcard__scene">
        <div className={`pcard__inner ${isBack ? 'is-flipped' : ''}`}>
          {/* ===== الوجه ===== */}
          <div className="pcard__face pcard__front">
            <div className="pcard__glow" aria-hidden="true" />

            <span className="pcard__brandname">
              {isPaymera ? (
                <>
                  <img className="pcard__blogo" src={paymeraLogo} alt="" aria-hidden="true" />
                  paymera
                </>
              ) : (
                'INDUSTMAP'
              )}
            </span>

            {/* شعارات الشبكات — كلها ظاهرة بالبداية، ولما يبلش يكتب بيضل شعار شبكته بس.
                Paymera بطاقات بنكية سورية فما في شبكات عالمية. */}
            <div className="pcard__net">
              {isPaymera ? (
                <span className="pcard__local">بطاقة بنكية سورية</span>
              ) : NetworkMark ? (
                <NetworkMark />
              ) : (
                <span className="pcard__netall">
                  <VisaMark />
                  <MastercardMark />
                  <AmexMark />
                </span>
              )}
            </div>

            <CardChip />
            <ContactlessMark />

            <div className={`pcard__number${hl('number')}`}>
              {displayNumber || '1234 5678 9123 4567'}
            </div>

            <div className={`pcard__name${hl('name')}`}>
              {name ? name.toUpperCase() : 'JOHN DOE'}
            </div>

            <div className={`pcard__valid${hl('expiry')}`}>
              <span className="pcard__valid-label">VALID THRU</span>
              <span className="pcard__valid-value">{expiry || '10/28'}</span>
            </div>
          </div>

          {/* ===== الظهر ===== */}
          <div className="pcard__face pcard__back">
            <div className="pcard__stripe" />
            <span className="pcard__sig-label">AUTHORISED SIGNATURE</span>
            <div className="pcard__sig" />
            <div className={`pcard__cvv${!isBusy && focused === 'cvv' ? ' is-focused' : ''}`}>
              {cvv || '123'}
            </div>
            <div className="pcard__back-logo">
              {isPaymera ? (
                <span className="pcard__blogo-wrap">
                  <img className="pcard__blogo" src={paymeraLogo} alt="" aria-hidden="true" />
                  paymera
                </span>
              ) : NetworkMark ? (
                <NetworkMark />
              ) : (
                'INDUSTMAP'
              )}
            </div>
            <p className="pcard__footnote">
              {isPaymera
                ? 'بيانات للعرض فقط — الدفع يتم عبر بوابة Paymera الآمنة ولا يتم تخزين أي بيانات بطاقة.'
                : 'هذه بيانات مؤقتة لأغراض العرض فقط — Placeholder data for preview purposes only.'}
            </p>
          </div>
        </div>
      </div>

      {/* ===== حالات المعالجة والنتيجة ===== */}
      {isBusy && (
        <div className="pcard__status" role="status" aria-live="polite">
          <span className="pcard__spinner" aria-hidden="true" />
          <span>جاري معالجة عملية الدفع...</span>
        </div>
      )}

      {status === 'success' && (
        <div className="pcard__result" role="status" aria-live="polite">
          <SuccessCheck />
          <strong>تم الدفع بنجاح</strong>
          <span>تم تأكيد اشتراكك.</span>
        </div>
      )}

      {status === 'failed' && (
        <div className="pcard__result pcard__result--fail" role="alert">
          <FailIcon />
          <strong>لم تتم عملية الدفع</strong>
          <span>تحقق من معلومات البطاقة وحاول مرة أخرى.</span>
        </div>
      )}
    </div>
  )
}

export default PaymentCard
