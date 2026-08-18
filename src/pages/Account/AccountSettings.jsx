import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import SiteHeader from '../../components/SiteHeader/SiteHeader'
import SiteFooter from '../../components/SiteFooter/SiteFooter'
import { selectUser } from '../../store/selectors/authSelector'
import { toApiPhone } from '../../store/thunks/authThunk'
import {
  fetchBasicProfileThunk,
  updateBasicProfileThunk,
  fetchProfessionalProfileThunk,
  createSupplierProfileThunk,
  updateProfileThunk,
} from '../../store/thunks/profileThunk'
import { fetchAddressesThunk, createAddressThunk, updateAddressThunk, deleteAddressThunk } from '../../store/thunks/addressThunk'
import { fetchCountriesThunk, fetchGovernoratesThunk, fetchCitiesThunk } from '../../store/thunks/locationThunk'
import { selectAddresses, selectAddressesLoading, selectAddressesError } from '../../store/selectors/addressSelector'
import { selectCountries, selectGovernoratesFor, selectCitiesFor } from '../../store/selectors/locationSelector'
import { PencilIcon, TrashIcon, PlusIcon, CheckCircleIcon } from '../../components/Icons/Icons'
import { PhoneField, PHONE_COUNTRIES } from '../../components/PhoneField/PhoneField'
// نفس خانة رقم الهاتف المستخدمة بصفحة تسجيل الدخول (شكلاً وسلوكاً) — الستايل
// (auth-field / auth-phone / auth-country-menu) جاي من Auth.css نفسه.
import '../Auth/Auth.css'
import './AccountSettings.css'

// بيحاول يطابق رقم هاتف كامل (مثلاً "+966500000000" الراجع من GET /v1/profile)
// مع رمز دولة من قائمتنا، ويرجّع {country, digits} — أطول Dial code أول حتى ما
// نطابق بالغلط (مثلاً +20 قبل +966 لو فيه تشابه بالبادئة).
const parsePhoneValue = (raw) => {
  const digitsOnly = String(raw || '').replace(/\D/g, '')
  const byLongestDial = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length)
  for (const country of byLongestDial) {
    const dialDigits = country.dial.replace(/\D/g, '')
    if (digitsOnly.startsWith(dialDigits)) {
      return { country, digits: digitsOnly.slice(dialDigits.length) }
    }
  }
  return { country: PHONE_COUNTRIES.find((c) => c.code === 'ae') || PHONE_COUNTRIES[0], digits: digitsOnly }
}

// ⚠️ range_type لقواعد مواعيد التسليم (lead_time_rules) مو موثّق كـ enum صريح
// بتوثيق الـ Swagger — بس المثال الوحيد المعطى كان "between". هاي القيم الثلاث
// منطقية (بين/أكثر من/حتى) بس لازم تتأكد من مطوّر الباك اند شو بالضبط القيم
// المقبولة قبل ما تعتمد عليها بالإنتاج.
const RANGE_TYPES = [
  { value: 'between', label: 'بين' },
  { value: 'above', label: 'أكثر من' },
  { value: 'up_to', label: 'حتى' },
]

const emptyLeadTimeRule = () => ({
  range_type: 'between',
  from_quantity: '',
  to_quantity: '',
  lead_time_days: '',
})

const AccountSettings = () => {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectUser)
  const [tab, setTab] = useState('basic') // basic | professional

  return (
    <div className="account-settings-page" dir="rtl">
      <SiteHeader />

      <main className="account-settings">
        <h1 className="account-settings__title">إعدادات الحساب</h1>

        <div className="account-settings__tabs">
          <button
            type="button"
            className={`account-settings__tab ${tab === 'basic' ? 'is-active' : ''}`}
            onClick={() => setTab('basic')}
          >
            المعلومات الأساسية
          </button>
          <button
            type="button"
            className={`account-settings__tab ${tab === 'professional' ? 'is-active' : ''}`}
            onClick={() => setTab('professional')}
          >
            الملف المهني
          </button>
          <button
            type="button"
            className={`account-settings__tab ${tab === 'addresses' ? 'is-active' : ''}`}
            onClick={() => setTab('addresses')}
          >
            العناوين
          </button>
        </div>

        <div className="account-settings__panel">
          {tab === 'basic' && <BasicProfileTab currentUser={currentUser} dispatch={dispatch} />}
          {tab === 'professional' && <ProfessionalProfileTab dispatch={dispatch} />}
          {tab === 'addresses' && <AddressesTab dispatch={dispatch} />}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

/* ===================== المعلومات الأساسية ===================== */

const BasicProfileTab = ({ currentUser, dispatch }) => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', joinedAt: '' })
  const [phoneCountry, setPhoneCountry] = useState(PHONE_COUNTRIES.find((c) => c.code === 'ae') || PHONE_COUNTRIES[0])
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    dispatch(fetchBasicProfileThunk())
      .unwrap()
      .then((data) => {
        if (cancelled) return
        const parsedPhone = parsePhoneValue(data?.phone || currentUser?.phone)
        setForm({
          name: data?.name || currentUser?.name || '',
          email: data?.email || currentUser?.email || '',
          phone: parsedPhone.digits,
          joinedAt: data?.joined_at || '',
        })
        setPhoneCountry(parsedPhone.country)
        setImagePreview(data?.image || currentUser?.avatarUrl || null)
      })
      .catch((message) => {
        if (!cancelled) setError(message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onPickImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await dispatch(
        updateBasicProfileThunk({
          name: form.name,
          email: form.email,
          phone: toApiPhone(form.phone, phoneCountry),
          imageFile,
        })
      ).unwrap()
      setSuccess('تم تحديث الملف الشخصي بنجاح')
      setImageFile(null)
    } catch (message) {
      setError(typeof message === 'string' ? message : 'تعذّر حفظ التعديلات')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="account-settings__loading">جارِ التحميل...</div>

  return (
    <form className="account-settings__form" onSubmit={onSubmit}>
      <div className="account-settings__avatar-row">
        <div className="account-settings__avatar">
          {imagePreview ? <img src={imagePreview} alt="" /> : <span>{(form.name || 'م')[0]}</span>}
        </div>
        <div>
          <button type="button" className="account-settings__btn-outline" onClick={() => fileInputRef.current?.click()}>
            <PencilIcon size={14} />
            تغيير الصورة
          </button>
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" hidden onChange={onPickImage} />
          <p className="account-settings__hint">JPG، PNG، GIF أو WEBP — حتى 5 ميجابايت</p>
        </div>
      </div>

      <label className="account-settings__field">
        <span>الاسم الكامل</span>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
      </label>

      <label className="account-settings__field">
        <span>البريد الإلكتروني</span>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />
      </label>

      <PhoneField
        value={form.phone}
        onChange={(val) => setForm((prev) => ({ ...prev, phone: val }))}
        country={phoneCountry}
        onCountryChange={setPhoneCountry}
        required
      />

      {form.joinedAt && (
        <div className="account-settings__field account-settings__field--readonly">
          <span>تاريخ الانضمام</span>
          <span>{form.joinedAt}</span>
        </div>
      )}

      {error && <p className="account-settings__error">{error}</p>}
      {success && (
        <p className="account-settings__success">
          <CheckCircleIcon size={16} />
          {success}
        </p>
      )}

      <button type="submit" className="account-settings__btn-primary" disabled={saving}>
        {saving ? 'جارِ الحفظ...' : 'حفظ التعديلات'}
      </button>
    </form>
  )
}

/* ===================== الملف المهني (مورّد) ===================== */

const ProfessionalProfileTab = ({ dispatch }) => {
  const [loading, setLoading] = useState(true)
  const [hasProfile, setHasProfile] = useState(false)
  const [existing, setExisting] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    dispatch(fetchProfessionalProfileThunk())
      .unwrap()
      .then((data) => {
        if (cancelled) return
        setExisting(data)
        setHasProfile(Boolean(data))
      })
      .catch((message) => {
        if (!cancelled) setError(message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (loading) return <div className="account-settings__loading">جارِ التحميل...</div>
  if (error && !hasProfile) return <p className="account-settings__error">{error}</p>

  return hasProfile ? (
    <SupplierProfileEditForm dispatch={dispatch} existing={existing} />
  ) : (
    <SupplierProfileCreateForm dispatch={dispatch} onCreated={(data) => setExisting(data)} />
  )
}

// المستخدم لسا ما عنده ملف مورّد — نموذج الإنشاء الأول (POST /v1/profile)
const SupplierProfileCreateForm = ({ dispatch }) => {
  const [form, setForm] = useState({
    business_name: '',
    city_country: '',
    factory_name: '',
    commercial_register: '',
    industrial_license: '',
    factory_address: '',
    production_capacity: '',
    description: '',
    categoryIdsText: '',
  })
  const [leadTimeRules, setLeadTimeRules] = useState([emptyLeadTimeRule()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const updateField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const updateRule = (index, key, value) => {
    setLeadTimeRules((prev) => prev.map((rule, i) => (i === index ? { ...rule, [key]: value } : rule)))
  }

  const addRule = () => setLeadTimeRules((prev) => [...prev, emptyLeadTimeRule()])
  const removeRule = (index) => setLeadTimeRules((prev) => prev.filter((_, i) => i !== index))

  const onSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const categoryIds = form.categoryIdsText
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)

      const rules = leadTimeRules
        .filter((r) => r.from_quantity !== '' || r.to_quantity !== '' || r.lead_time_days !== '')
        .map((r) => ({
          range_type: r.range_type,
          from_quantity: Number(r.from_quantity) || 0,
          to_quantity: Number(r.to_quantity) || 0,
          lead_time_days: Number(r.lead_time_days) || 0,
        }))

      await dispatch(
        createSupplierProfileThunk({
          business_name: form.business_name,
          city_country: form.city_country,
          factory_name: form.factory_name,
          commercial_register: form.commercial_register,
          industrial_license: form.industrial_license,
          factory_address: form.factory_address,
          production_capacity: form.production_capacity,
          description: form.description,
          category_ids: categoryIds,
          lead_time_rules: rules,
        })
      ).unwrap()
      setSuccess(true)
    } catch (message) {
      setError(typeof message === 'string' ? message : 'تعذّر إنشاء الملف المهني')
    } finally {
      setSaving(false)
    }
  }

  if (success) {
    return (
      <div className="account-settings__success-block">
        <CheckCircleIcon size={28} />
        <h3>تم إنشاء ملفك المهني بنجاح</h3>
        <p>أعد فتح هذه الصفحة لعرض بياناته أو تعديلها.</p>
      </div>
    )
  }

  return (
    <form className="account-settings__form" onSubmit={onSubmit}>
      <p className="account-settings__note">
        ما عندك ملف مورّد بعد — عبّي البيانات تحت لإنشائه لأول مرة.
      </p>

      <label className="account-settings__field">
        <span>اسم النشاط التجاري</span>
        <input type="text" value={form.business_name} onChange={updateField('business_name')} required />
      </label>

      <label className="account-settings__field">
        <span>المدينة / الدولة</span>
        <input type="text" value={form.city_country} onChange={updateField('city_country')} placeholder="مثال: الرياض، السعودية" required />
      </label>

      <label className="account-settings__field">
        <span>اسم المصنع</span>
        <input type="text" value={form.factory_name} onChange={updateField('factory_name')} required />
      </label>

      <label className="account-settings__field">
        <span>السجل التجاري</span>
        <input type="text" value={form.commercial_register} onChange={updateField('commercial_register')} />
      </label>

      <label className="account-settings__field">
        <span>الرخصة الصناعية</span>
        <input type="text" value={form.industrial_license} onChange={updateField('industrial_license')} />
      </label>

      <label className="account-settings__field">
        <span>عنوان المصنع</span>
        <input type="text" value={form.factory_address} onChange={updateField('factory_address')} />
      </label>

      <label className="account-settings__field">
        <span>الطاقة الإنتاجية</span>
        <input type="text" value={form.production_capacity} onChange={updateField('production_capacity')} placeholder="مثال: 500 وحدة/شهر" />
      </label>

      <label className="account-settings__field">
        <span>نبذة عن النشاط</span>
        <textarea rows={4} value={form.description} onChange={updateField('description')} />
      </label>

      <label className="account-settings__field">
        <span>أرقام الفئات (مفصولة بفاصلة)</span>
        <input
          type="text"
          dir="ltr"
          value={form.categoryIdsText}
          onChange={updateField('categoryIdsText')}
          placeholder="مثال: 1, 4, 7"
        />
        <p className="account-settings__hint">
          ⚠️ لسا ما في قائمة فئات حقيقية مربوطة بالواجهة — لازم تعرف أرقام الفئات المطلوبة من مطوّر الباك اند مؤقتاً.
        </p>
      </label>

      <div className="account-settings__lead-rules">
        <div className="account-settings__lead-rules-header">
          <span>مواعيد التسليم حسب الكمية</span>
          <button type="button" className="account-settings__btn-outline" onClick={addRule}>
            <PlusIcon size={14} />
            إضافة قاعدة
          </button>
        </div>
        {leadTimeRules.map((rule, index) => (
          <div className="account-settings__lead-rule-row" key={index}>
            <select value={rule.range_type} onChange={(e) => updateRule(index, 'range_type', e.target.value)}>
              {RANGE_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              placeholder="من"
              value={rule.from_quantity}
              onChange={(e) => updateRule(index, 'from_quantity', e.target.value)}
            />
            <input
              type="number"
              min="0"
              placeholder="إلى"
              value={rule.to_quantity}
              onChange={(e) => updateRule(index, 'to_quantity', e.target.value)}
            />
            <input
              type="number"
              min="0"
              placeholder="أيام التسليم"
              value={rule.lead_time_days}
              onChange={(e) => updateRule(index, 'lead_time_days', e.target.value)}
            />
            {leadTimeRules.length > 1 && (
              <button type="button" className="account-settings__btn-icon-danger" onClick={() => removeRule(index)} aria-label="حذف">
                <TrashIcon size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      {error && <p className="account-settings__error">{error}</p>}

      <button type="submit" className="account-settings__btn-primary" disabled={saving}>
        {saving ? 'جارِ الإنشاء...' : 'إنشاء الملف المهني'}
      </button>
    </form>
  )
}

// المستخدم عنده ملف مورّد أصلاً — نموذج التعديل (PUT /v1/profile).
// ⚠️ ملاحظة: PUT /v1/profile حسب التوثيق ما بيقبل تعديل lead_time_rules إطلاقاً
// (الحقل موجود بس بـ POST الإنشاء الأول) — فبنعرضها هون بس للقراءة.
const SupplierProfileEditForm = ({ dispatch, existing }) => {
  const [form, setForm] = useState({
    factory_name: existing?.factory_name || '',
    commercial_register: existing?.commercial_register || '',
    industrial_license: existing?.industrial_license || '',
    factory_address: existing?.factory_address || '',
    production_capacity: existing?.production_capacity || '',
    description: existing?.description || '',
    categoryIdsText: '',
  })
  const [coverImageFile, setCoverImageFile] = useState(null)
  const [removeCoverImage, setRemoveCoverImage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const updateField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const categoryIds = form.categoryIdsText
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)

      await dispatch(
        updateProfileThunk({
          supplierProfile: {
            factory_name: form.factory_name,
            commercial_register: form.commercial_register,
            industrial_license: form.industrial_license,
            factory_address: form.factory_address,
            production_capacity: form.production_capacity,
            description: form.description,
          },
          categoryIds: categoryIds.length ? categoryIds : undefined,
          coverImageFile,
          removeCoverImage,
        })
      ).unwrap()
      setSuccess('تم تحديث الملف المهني بنجاح')
      setCoverImageFile(null)
      setRemoveCoverImage(false)
    } catch (message) {
      setError(typeof message === 'string' ? message : 'تعذّر حفظ التعديلات')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="account-settings__form" onSubmit={onSubmit}>
      <label className="account-settings__field">
        <span>اسم المصنع</span>
        <input type="text" value={form.factory_name} onChange={updateField('factory_name')} />
      </label>

      <label className="account-settings__field">
        <span>السجل التجاري</span>
        <input type="text" value={form.commercial_register} onChange={updateField('commercial_register')} />
      </label>

      <label className="account-settings__field">
        <span>الرخصة الصناعية</span>
        <input type="text" value={form.industrial_license} onChange={updateField('industrial_license')} />
      </label>

      <label className="account-settings__field">
        <span>عنوان المصنع</span>
        <input type="text" value={form.factory_address} onChange={updateField('factory_address')} />
      </label>

      <label className="account-settings__field">
        <span>الطاقة الإنتاجية</span>
        <input type="text" value={form.production_capacity} onChange={updateField('production_capacity')} />
      </label>

      <label className="account-settings__field">
        <span>نبذة عن النشاط</span>
        <textarea rows={4} value={form.description} onChange={updateField('description')} />
      </label>

      <label className="account-settings__field">
        <span>أرقام الفئات الجديدة (اختياري، مفصولة بفاصلة)</span>
        <input type="text" dir="ltr" value={form.categoryIdsText} onChange={updateField('categoryIdsText')} placeholder="اتركه فاضي لعدم التغيير" />
      </label>

      <label className="account-settings__field">
        <span>صورة الغلاف</span>
        <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={(e) => setCoverImageFile(e.target.files?.[0] || null)} />
      </label>

      <label className="account-settings__checkbox">
        <input type="checkbox" checked={removeCoverImage} onChange={(e) => setRemoveCoverImage(e.target.checked)} />
        <span>حذف صورة الغلاف الحالية</span>
      </label>

      {Array.isArray(existing?.lead_time_rules) && existing.lead_time_rules.length > 0 && (
        <div className="account-settings__lead-rules account-settings__lead-rules--readonly">
          <span className="account-settings__lead-rules-header">مواعيد التسليم الحالية (للقراءة فقط)</span>
          {existing.lead_time_rules.map((rule) => (
            <div className="account-settings__lead-rule-row account-settings__lead-rule-row--readonly" key={rule.id}>
              <span>{RANGE_TYPES.find((t) => t.value === rule.range_type)?.label || rule.range_type}</span>
              <span>{rule.from_quantity}</span>
              <span>{rule.to_quantity}</span>
              <span>{rule.lead_time_days} يوم</span>
            </div>
          ))}
        </div>
      )}

      {error && <p className="account-settings__error">{error}</p>}
      {success && (
        <p className="account-settings__success">
          <CheckCircleIcon size={16} />
          {success}
        </p>
      )}

      <button type="submit" className="account-settings__btn-primary" disabled={saving}>
        {saving ? 'جارِ الحفظ...' : 'حفظ التعديلات'}
      </button>
    </form>
  )
}

/* ===================== العناوين ===================== */

const AddressesTab = ({ dispatch }) => {
  const addresses = useSelector(selectAddresses)
  const loading = useSelector(selectAddressesLoading)
  const error = useSelector(selectAddressesError)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    dispatch(fetchAddressesThunk())
    dispatch(fetchCountriesThunk())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startEdit = (address) => {
    setEditingId(address.id)
    setShowForm(true)
  }
  const startCreate = () => {
    setEditingId(null)
    setShowForm(true)
  }
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
  }
  const removeAddress = (addressId) => {
    if (window.confirm('حذف هذا العنوان نهائياً؟')) dispatch(deleteAddressThunk(addressId))
  }

  const editingAddress = editingId ? addresses.find((a) => a.id === editingId) : null

  return (
    <div>
      {loading && !addresses.length ? (
        <div className="account-settings__loading">جارِ التحميل...</div>
      ) : (
        <div className="account-settings__form">
          {error && <p className="account-settings__error">{error}</p>}

          {addresses.map((address) => (
            <div key={address.id} style={{ border: '1px solid #e8e8e8', borderRadius: 8, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <b>{address.title || address.name}</b>
                  {address.is_default && <span style={{ marginRight: 8, fontSize: 12, color: '#1c5d70', fontWeight: 600 }}>(افتراضي)</span>}
                  <p style={{ margin: '6px 0 0', fontSize: 13, color: '#595959' }}>
                    {[address.name, address.phone, address.city, address.district, address.street, address.building_no].filter(Boolean).join('، ')}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button type="button" className="account-settings__btn-outline" onClick={() => startEdit(address)}>
                    <PencilIcon size={14} />
                  </button>
                  <button type="button" className="account-settings__btn-icon-danger" onClick={() => removeAddress(address.id)} aria-label="حذف">
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {!addresses.length && !loading && <p className="account-settings__note">ما في عناوين محفوظة بعد.</p>}

          {!showForm && (
            <button type="button" className="account-settings__btn-outline" onClick={startCreate} style={{ alignSelf: 'flex-start' }}>
              <PlusIcon size={14} />
              إضافة عنوان جديد
            </button>
          )}
        </div>
      )}

      {showForm && <AddressForm dispatch={dispatch} existing={editingAddress} onDone={closeForm} onCancel={closeForm} />}
    </div>
  )
}

const AddressForm = ({ dispatch, existing, onDone, onCancel }) => {
  const countries = useSelector(selectCountries)
  const [form, setForm] = useState({
    title: existing?.title || '',
    name: existing?.name || '',
    district: existing?.district || '',
    street: existing?.street || '',
    building_no: existing?.building_no || '',
    flat_no: existing?.flat_no || '',
    description: existing?.description || '',
    is_default: existing?.is_default || false,
  })
  const [phone, setPhone] = useState('')
  const [phoneCountry, setPhoneCountry] = useState(PHONE_COUNTRIES.find((c) => c.code === 'ae') || PHONE_COUNTRIES[0])
  const [countryId, setCountryId] = useState('')
  const [governorateId, setGovernorateId] = useState('')
  const [cityId, setCityId] = useState(existing?.city_id ? String(existing.city_id) : '')
  const [changeCity, setChangeCity] = useState(!existing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const governorates = useSelector(selectGovernoratesFor(countryId))
  const cities = useSelector(selectCitiesFor(governorateId))

  useEffect(() => {
    if (existing?.phone) {
      const parsed = parsePhoneValue(existing.phone)
      setPhone(parsed.digits)
      setPhoneCountry(parsed.country)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (countryId) dispatch(fetchGovernoratesThunk(countryId))
  }, [countryId, dispatch])

  useEffect(() => {
    if (governorateId) dispatch(fetchCitiesThunk(governorateId))
  }, [governorateId, dispatch])

  const updateField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    if (!cityId) {
      setError('اختر المدينة أولاً')
      return
    }
    setSaving(true)
    setError('')
    const payload = {
      title: form.title || undefined,
      name: form.name,
      phone: toApiPhone(phone, phoneCountry),
      city_id: Number(cityId),
      district: form.district || undefined,
      street: form.street,
      building_no: form.building_no,
      flat_no: form.flat_no || undefined,
      description: form.description || undefined,
      is_default: form.is_default,
    }
    try {
      if (existing) {
        await dispatch(updateAddressThunk({ addressId: existing.id, payload: { ...payload, id: existing.id } })).unwrap()
      } else {
        await dispatch(createAddressThunk(payload)).unwrap()
      }
      onDone()
    } catch (message) {
      setError(typeof message === 'string' ? message : 'تعذّر حفظ العنوان')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="account-settings__form" onSubmit={onSubmit} style={{ marginTop: 16, borderTop: '1px dashed #d9d9d9', paddingTop: 16 }}>
      <label className="account-settings__field">
        <span>مسمّى العنوان (اختياري)</span>
        <input type="text" value={form.title} onChange={updateField('title')} placeholder="مثال: المكتب الرئيسي" />
      </label>

      <label className="account-settings__field">
        <span>الاسم الكامل</span>
        <input type="text" value={form.name} onChange={updateField('name')} required />
      </label>

      <PhoneField value={phone} onChange={setPhone} country={phoneCountry} onCountryChange={setPhoneCountry} required />

      {existing && !changeCity ? (
        <div className="account-settings__field account-settings__field--readonly">
          <span>المدينة الحالية</span>
          <span>
            {existing.city}
            <button type="button" className="account-settings__btn-outline" style={{ marginRight: 8 }} onClick={() => setChangeCity(true)}>
              تغيير
            </button>
          </span>
        </div>
      ) : (
        <>
          <label className="account-settings__field">
            <span>الدولة</span>
            <select
              value={countryId}
              onChange={(e) => {
                setCountryId(e.target.value)
                setGovernorateId('')
                setCityId('')
              }}
              required
            >
              <option value="">اختر الدولة</option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="account-settings__field">
            <span>المحافظة</span>
            <select
              value={governorateId}
              onChange={(e) => {
                setGovernorateId(e.target.value)
                setCityId('')
              }}
              disabled={!countryId}
              required
            >
              <option value="">اختر المحافظة</option>
              {governorates.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label className="account-settings__field">
            <span>المدينة</span>
            <select value={cityId} onChange={(e) => setCityId(e.target.value)} disabled={!governorateId} required>
              <option value="">اختر المدينة</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </>
      )}

      <label className="account-settings__field">
        <span>الحي (اختياري)</span>
        <input type="text" value={form.district} onChange={updateField('district')} />
      </label>

      <label className="account-settings__field">
        <span>الشارع</span>
        <input type="text" value={form.street} onChange={updateField('street')} required />
      </label>

      <label className="account-settings__field">
        <span>رقم المبنى</span>
        <input type="text" value={form.building_no} onChange={updateField('building_no')} required />
      </label>

      <label className="account-settings__field">
        <span>رقم الشقة (اختياري)</span>
        <input type="text" value={form.flat_no} onChange={updateField('flat_no')} />
      </label>

      <label className="account-settings__field">
        <span>تفاصيل إضافية (اختياري)</span>
        <textarea rows={2} value={form.description} onChange={updateField('description')} />
      </label>

      <label className="account-settings__checkbox">
        <input
          type="checkbox"
          checked={form.is_default}
          onChange={(e) => setForm((prev) => ({ ...prev, is_default: e.target.checked }))}
        />
        <span>اعتماده كعنوان افتراضي</span>
      </label>

      {error && <p className="account-settings__error">{error}</p>}

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="account-settings__btn-primary" disabled={saving}>
          {saving ? 'جارِ الحفظ...' : existing ? 'حفظ التعديلات' : 'إضافة العنوان'}
        </button>
        <button type="button" className="account-settings__btn-outline" onClick={onCancel}>
          إلغاء
        </button>
      </div>
    </form>
  )
}

export default AccountSettings
