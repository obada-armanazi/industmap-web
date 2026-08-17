import { useLocation } from 'react-router-dom'
import './RFQChat.css'

const Building = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v15M12 21v-8a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v8M4 21h16M8 9h.01M8 13h.01M8 17h.01" /></svg>
const Phone = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 10.5 10.5 0 0 0 3.3.5 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 10.5 10.5 0 0 0 .5 3.3 1 1 0 0 1-.25 1Z" /></svg>
const Settings = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 13a7.9 7.9 0 0 0 0-2l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1L15 3h-6l-.3 2a8 8 0 0 0-1.7 1l-2.4-1-2 3.5L4.6 11a7.9 7.9 0 0 0 0 2l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1L9 21h6l.3-2a8 8 0 0 0 1.7-1l2.4 1 2-3.5Z" /></svg>
const Tag = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12 12 3h7a2 2 0 0 1 2 2v7l-9 9a2 2 0 0 1-2.8 0l-6.2-6.2a2 2 0 0 1 0-2.8Z" /><circle cx="15.5" cy="8.5" r="1.3" /></svg>
const Paperclip = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5 15 5.6a3.2 3.2 0 0 1 4.5 4.5l-8.4 8.4a5.4 5.4 0 0 1-7.6-7.6L12 2.4" /></svg>
const Send = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-8.5 18-2.7-7.8L3 10.5 21 3Z" /><path d="m9.8 13.2 4.3-4.3" /></svg>
const Refresh = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></svg>

function RFQChat() {
  const { state } = useLocation()
  const supplier = state?.supplier || 'شركة المسبوكات المعدنية الوطنية'

  return <main className="rfqc-page" dir="rtl">
    <section className="rfqc">
      <header className="rfqc__head">
        <div className="rfqc__company">
          <span><Building /></span>
          <div><b>{supplier}</b><small><span className="rfqc__dot" /> مورد معتمد · الرياض، السعودية</small></div>
        </div>
        <div>
          <button type="button" aria-label="اتصال"><Phone /></button>
          <button type="button" aria-label="إعدادات"><Settings /></button>
        </div>
      </header>

      <div className="rfqc__messages">
        <i>اليوم، 10:30 صباحاً</i>
        <p className="them">تحية طيبة، لقد قمنا بمراجعة المواصفات الفنية المطلوبة للصمامات. نؤكد قدرتنا على تلبية المعايير المطلوبة بالكامل. هل يمكننا مناقشة جدول التوريد؟</p>
        <p className="me">أهلاً بكم. الجدول الزمني الحالي مناسب، لكننا نحتاج إلى تخفيض السعر بنسبة 5% للكميات التي تتجاوز 500 وحدة لضمان الموافقة النهائية من قسم المشتريات.</p>
        <article className="rfqc__offer">
          <span><Tag /></span>
          <h3>تم تقديم عرض معدل</h3>
          <p>قام المورد بتعديل السعر ليتناسب مع طلبكم</p>
          <div><small>السعر السابق<br /><s>245 SAR</s></small><small>السعر الجديد<br /><b>232.75 SAR</b></small></div>
          <button type="button" className="rfqc-button primary">قبول العرض</button>
          <button type="button" className="rfqc-button ghost">رفض</button>
        </article>
        <p className="them">مرفق طيه تفاصيل الخصم المطبق وجدول التسليم المعدل.</p>
      </div>

      <footer className="rfqc__footer">
        <button type="button" aria-label="إرفاق"><Paperclip /></button>
        <div className="rfqc__input" contentEditable suppressContentEditableWarning>اكتب رسالتك هنا...</div>
        <button type="button" className="rfqc__send" aria-label="إرسال"><Send /></button>
      </footer>
    </section>

    <aside className="rfqc-side">
      <h2>تفاصيل الطلب الفني</h2>
      <p>رقم الطلب: RFQ-88291#</p>
      <b><Refresh /> مرحلة التفاوض النشط</b>
      <div className="rfqc-side__product"><span>صمامات فولاذية عالية الضغط - موديل X200</span><small>الكمية: 500 وحدة</small></div>
      <h3>تفاصيل العرض الحالي</h3>
      <dl>
        <dt>سعر الوحدة</dt><dd>245.00 SAR</dd>
        <dt>الإجمالي</dt><dd>122,500.00 SAR</dd>
        <dt>مدة التوريد</dt><dd>14 يوم عمل</dd>
      </dl>
      <button type="button" className="rfqc-button gold">قبول العرض</button>
    </aside>
  </main>
}
export default RFQChat
