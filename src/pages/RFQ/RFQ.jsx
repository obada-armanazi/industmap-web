import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { showAppLoader } from '../../utils/appLoader'
import './RFQ.css'

const steps = ['المعلومات الأساسية', 'المواصفات الفنية', 'الخدمات اللوجستية']
const options = {
  category: ['المضخات والصمامات', 'معدات التصنيع', 'الحديد والصلب', 'الطاقة والكهرباء'],
  sector: ['النفط والغاز', 'البناء والتشييد', 'الصناعات الكيماوية', 'المياه ومعالجتها'],
}

const Check = () => <span className="rfq2-check">✓</span>
const ChevronDown = () => <svg className="rfq2-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
const Arrow = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 6-6m-6 6 6 6m-6-6h12" /></svg>
const Trash = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" /></svg>
const Doc = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M14 3v4h4" /></svg>
const UploadFile = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0-4 4m4-4 4 4" /><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" /></svg>

function Select({ value, placeholder, values, onChange }) {
  const [open, setOpen] = useState(false)
  return <div className="rfq2-select"><button type="button" onClick={() => setOpen(!open)}><span className={value ? '' : 'is-placeholder'}>{value || placeholder}</span><ChevronDown /></button>{open && <div className="rfq2-select__menu">{values.map((item) => <button key={item} type="button" onClick={() => { onChange(item); setOpen(false) }} className={item === value ? 'selected' : ''}>{item}{item === value && <Check />}</button>)}</div>}</div>
}

export function Progress({ step, exit }) {
  return <header className="rfq2-progress" dir="rtl"><button type="button" className="rfq2-exit" onClick={exit} aria-label="إغلاق">×</button><ol>{steps.map((label, index) => <li className={index === step ? 'active' : index < step ? 'done' : ''} key={label}><span>{index < step ? <Check /> : index + 1}</span><b>{label}</b>{index < 2 && <i />}</li>)}</ol></header>
}

function RFQ() {
  const navigate = useNavigate(); const [params] = useSearchParams()
  const [step, setStep] = useState(0); const [file, setFile] = useState(null); const [certs, setCerts] = useState([])
  const [data, setData] = useState({ name: params.get('product') || '', category: '', sector: '', material: '', description: '', specs: '', otherCert: '' })
  const set = (key, value) => setData((old) => ({ ...old, [key]: value }))
  const toggleCert = (cert) => setCerts((old) => old.includes(cert) ? old.filter((x) => x !== cert) : [...old, cert])
  const valid = step !== 0 || (data.name && data.category && data.sector)
  const next = () => { if (!valid) return; if (step === 1) { showAppLoader(); navigate('/rfq/logistics', { state: { ...data, certs, fileName: file?.name } }) } else setStep((x) => x + 1) }

  return <main className={`rfq2-page ${step === 0 ? 'rfq2-page--teal' : ''}`} dir="rtl"><Progress step={step} exit={() => navigate('/home')} /><section className={`rfq2-workspace step-${step}`}><section className="rfq2-card" key={step}><header><h1>{step === 0 ? 'طلب توريد مخصص' : 'المواصفات الفنية والمرفقات'}</h1><p>{step === 0 ? 'يرجى تقديم التفاصيل الأولية لمتطلبات التصنيع أو التوريد الخاصة بك.' : 'قم بإضافة كافة التفاصيل التقنية والرسومات الهندسية لضمان جودة التصنيع.'}</p></header>{step === 0 && <div className="rfq2-fields"><label className="full">اسم المنتج<input value={data.name} onChange={e => set('name', e.target.value)} placeholder="مثال: قطع غيار فولاذية محددة" /></label><label>الفئة<Select value={data.category} placeholder="اختر الفئة" values={options.category} onChange={v => set('category', v)} /></label><label>القطاع<Select value={data.sector} placeholder="اختر نوع القطاع" values={options.sector} onChange={v => set('sector', v)} /></label><label className="full">المادة الأساسية<input value={data.material} onChange={e => set('material', e.target.value)} placeholder="مثال: ألمنيوم 6061" /></label><label className="full">وصف موجز<textarea value={data.description} onChange={e => set('description', e.target.value)} placeholder="قدم وصفاً مختصراً لاحتياجاتك الفنية والاستخدام المقصود..." /></label></div>}{step === 1 && <div className="rfq2-fields"><label className="full">المواصفات الفنية بالتفصيل<textarea value={data.specs} onChange={e => set('specs', e.target.value)} placeholder="اذكر نوع المادة، الأبعاد، الدقة المطلوبة، وطريقة المعالجة..." /></label><div className="full rfq2-cert"><b>الشهادات المطلوبة</b><div>{['ISO 9001', 'CE Marking', 'RoHS'].map(c => <button type="button" key={c} onClick={() => toggleCert(c)} className={certs.includes(c) ? 'checked' : ''}>{c}<i>{certs.includes(c) && '✓'}</i></button>)}</div><input value={data.otherCert} onChange={e => set('otherCert', e.target.value)} placeholder="شهادات أخرى (مثال: ASME, API...)" /></div><label className="full">الرسومات التقنية والمرفقات (CAD, PDF, Images)<span className="rfq2-upload"><input type="file" onChange={e => setFile(e.target.files?.[0])} /><b><UploadFile /></b><strong>اسحب الملفات هنا أو اضغط للتحميل</strong><small>الحد الأقصى للملف: 50 ميجابايت. التنسيقات: dwg, .step, .pdf, .jpg, .png</small></span>{file && <span className="rfq2-file"><Doc /><span className="rfq2-file__info"><strong>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(1)} ميجابايت</small></span><button type="button" className="rfq2-file__remove" onClick={() => setFile(null)} aria-label="حذف الملف"><Trash /></button></span>}</label></div>}<footer><button type="button" className="rfq2-button primary" disabled={!valid} onClick={next}>التالي <Arrow /></button>{step > 0 && <button type="button" className="rfq2-button ghost" onClick={() => setStep(step - 1)}>السابق</button>}</footer></section></section></main>
}
export default RFQ
