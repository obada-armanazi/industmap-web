import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAiSettings } from '../../hooks/useAiSettings'
import { getAiCopy, PLAN_LIMITS } from '../../hooks/aiCopy'
import { WarningIcon } from '../Icons/Icons'
import { AI_FREE_MODE } from '../../config/pricing'
import './AiSettings.css'

/**
 * نافذة إعدادات IndustChat — بنمط نافذة إعدادات Claude.
 *
 * كل عنصر هون **شغّال فعلياً** عبر مخزن `useAiSettings`:
 * الثيم والخط والحركة واللغة بتنطبق فوراً على كل الواجهة،
 * والاسم/التعليمات/القدرات بتنبعت مع كل رسالة للشات.
 *
 * ⚠️ Demo: التخزين محلي (localStorage). بالإطلاق:
 *   GET/PUT /api/ai/settings · POST /api/ai/avatar · DELETE /api/ai/data
 */

const SECTION_IDS = [
  { id: 'general', labelKey: 'general', groupKey: 'settingsGroup' },
  { id: 'account', labelKey: 'account', groupKey: 'settingsGroup' },
  { id: 'usage', labelKey: 'usage', groupKey: 'settingsGroup' },
  { id: 'capabilities', labelKey: 'capabilities', groupKey: 'settingsGroup' },
  { id: 'privacy', labelKey: 'privacy', groupKey: 'settingsGroup' },
  { id: 'plan', labelKey: 'plan', groupKey: 'subscriptionGroup' },
  { id: 'data', labelKey: 'myData', groupKey: 'subscriptionGroup' },
]

const ROLE_IDS = ['factory', 'trader', 'buyer', 'admin']
const FOCUS_IDS = ['perf', 'cost', 'stock', 'suppliers']
const VOICE_IDS = ['female-calm', 'male-calm', 'female-lively']
/** قيم القطاع ثابتة بالعربي بالتخزين — العرض بيتبدّل مع اللغة */
const SECTOR_VALUES = [
  'الصناعات الهندسية',
  'مواد البناء',
  'حديد ومعادن',
  'بلاستيك',
  'أثاث',
  'نسيج',
  'أغذية',
  'كيماويات',
]

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

const Toggle = ({ on, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    className={`ais-toggle ${on ? 'is-on' : ''}`}
    onClick={() => onChange(!on)}
  >
    <span />
  </button>
)

const AiSettings = ({ open, onClose, initialSection = 'general', plan = 'plus', usage, email, user, onClearData }) => {
  const navigate = useNavigate()
  const { settings, set, toggleFocus, reset } = useAiSettings()
  const t = getAiCopy(settings.language)
  const [section, setSection] = useState(initialSection)
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  const touch = () => {
    setSaved(true)
    clearTimeout(touch._t)
    touch._t = setTimeout(() => setSaved(false), 1600)
  }
  const put = (k, v) => {
    set(k, v)
    touch()
  }

  const exportChats = () => {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('industmap_expert_'))
    const dump = Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]))
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `IndustChat-Export-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  // نافذة تأكيد مخصصة (بدل window.confirm الافتراضي بالمتصفح) — نفس نمط التأكيد
  // المستخدم بباقي التطبيق (صفحة الشات): أيقونة تحذير + عنوان + وصف + زر أحمر كامل العرض
  const [confirmDialog, setConfirmDialog] = useState(null)
  const closeConfirmDialog = () => setConfirmDialog(null)

  const clearAll = () => {
    setConfirmDialog({
      variant: 'danger',
      title: t.deleteAll,
      message: t.deleteConfirm,
      confirmLabel: t.deleteBtn,
      onConfirm: () => {
        Object.keys(localStorage)
          .filter((k) => k.startsWith('industmap_expert_'))
          .forEach((k) => localStorage.removeItem(k))
        onClearData?.()
        onClose?.()
        window.location.reload()
      },
    })
  }

  if (!open) return null

  const limits = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free
  const u = usage ?? { tokens_used: 0, images_generated: 0, images_analyzed: 0, files_uploaded: 0 }

  const sections = SECTION_IDS.map((s) => ({
    id: s.id,
    label: t[s.labelKey],
    group: t[s.groupKey],
  }))
  const filtered = query.trim()
    ? sections.filter((s) => s.label.toLowerCase().includes(query.trim().toLowerCase()))
    : sections
  const groups = [...new Set(filtered.map((s) => s.group))]

  const goUpgrade = () => {
    onClose?.()
    navigate('/account/subscription')
  }

  return (
    <div
      className="ais"
      dir={settings.language === 'en' ? 'ltr' : 'rtl'}
      lang={settings.language}
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="ais__box" role="dialog" aria-modal="true" aria-label={t.settings}>
        <aside className="ais__side">
          <div className="ais__search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.3-4.3" />
            </svg>
            <input type="text" value={query} placeholder={t.search} onChange={(e) => setQuery(e.target.value)} />
          </div>

          <nav className="ais__nav">
            {groups.map((g) => (
              <div key={g} className="ais__group">
                <span className="ais__group-label">{g}</span>
                {filtered
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      className={`ais__nav-item ${section === s.id ? 'is-on' : ''}`}
                      onClick={() => setSection(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
              </div>
            ))}
            {!filtered.length && <p className="ais__empty">{t.noResults}</p>}
          </nav>
        </aside>

        <div className="ais__content">
          <div className="ais__topbar">
            <span className={`ais__saved ${saved ? 'is-on' : ''}`}>{t.saved}</span>
            <button type="button" className="ais__close" onClick={onClose} aria-label={t.close}>
              <CloseIcon />
            </button>
          </div>

          {section === 'general' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.profile}</h2>

              <div className="ais__row">
                <label>{t.photo}</label>
                <div className="ais__avatar-wrap">
                  {user?.avatar ? (
                    <img className="ais__avatar ais__avatar--img" src={user.avatar} alt="" />
                  ) : (
                    <span className="ais__avatar">{user?.name?.charAt(0) || 'أ'}</span>
                  )}
                  <p className="ais__hint">{t.syncedFromAccount}</p>
                </div>
              </div>

              <div className="ais__row">
                <label>{t.fullName}</label>
                <input className="ais__input" value={user?.name || ''} disabled readOnly />
              </div>

              <div className="ais__row">
                <label>{t.roleLabel}</label>
                <select className="ais__input" value={settings.role} onChange={(e) => put('role', e.target.value)}>
                  {ROLE_IDS.map((id) => (
                    <option key={id} value={id}>
                      {t.roles[id]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ais__row ais__row--block">
                <div>
                  <label>{t.instructions}</label>
                  <p className="ais__hint">{t.instructionsHint}</p>
                </div>
                <textarea
                  className="ais__textarea"
                  rows={4}
                  maxLength={1000}
                  placeholder={t.instructionsPh}
                  value={settings.instructions}
                  onChange={(e) => put('instructions', e.target.value)}
                />
                <span className="ais__counter">{settings.instructions.length} / 1000</span>
              </div>

              <h2 className="ais__h ais__h--mt">{t.preferences}</h2>

              <div className="ais__row">
                <div>
                  <label>{t.appearance}</label>
                  <p className="ais__hint">{t.appearanceHint}</p>
                </div>
                <div className="ais__seg">
                  {[
                    { id: 'system', label: t.themeSystem },
                    { id: 'light', label: t.themeLight },
                    { id: 'dark', label: t.themeDark },
                  ].map((th) => (
                    <button
                      type="button"
                      key={th.id}
                      className={settings.theme === th.id ? 'is-on' : ''}
                      onClick={() => put('theme', th.id)}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ais__row">
                <label>{t.chatFont}</label>
                <select
                  className="ais__input ais__input--sm"
                  value={settings.chatFont}
                  onChange={(e) => put('chatFont', e.target.value)}
                >
                  <option value="Rubik">Rubik</option>
                  <option value="Tajawal">Tajawal</option>
                  <option value="System">{t.fontSystem}</option>
                </select>
              </div>

              <div className="ais__row">
                <label>{t.fontSize}</label>
                <div className="ais__seg">
                  {[
                    { id: 0.9, label: t.sizeSm },
                    { id: 1, label: t.sizeMd },
                    { id: 1.1, label: t.sizeLg },
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      className={settings.fontScale === s.id ? 'is-on' : ''}
                      onClick={() => put('fontScale', s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ais__row">
                <label>{t.language}</label>
                <div className="ais__seg">
                  {[
                    { id: 'ar', label: t.langAr },
                    { id: 'en', label: t.langEn },
                  ].map((l) => (
                    <button
                      type="button"
                      key={l.id}
                      className={settings.language === l.id ? 'is-on' : ''}
                      onClick={() => put('language', l.id)}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ais__row">
                <div>
                  <label>{t.motion}</label>
                  <p className="ais__hint">{t.motionHint}</p>
                </div>
                <Toggle on={settings.motion} onChange={(v) => put('motion', v)} label={t.motion} />
              </div>
            </div>
          )}

          {section === 'account' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.account}</h2>

              <div className="ais__row">
                <label>{t.email}</label>
                <span className="ais__static" dir="ltr">
                  {email}
                </span>
              </div>

              <div className="ais__row">
                <div>
                  <label>{t.sector}</label>
                  <p className="ais__hint">{t.sectorHint}</p>
                </div>
                <select
                  className="ais__input"
                  value={settings.sector}
                  onChange={(e) => put('sector', e.target.value)}
                >
                  {SECTOR_VALUES.map((value, i) => (
                    <option key={value} value={value}>
                      {t.sectors[i] ?? value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ais__row ais__row--block">
                <div>
                  <label>{t.focusAreas}</label>
                  <p className="ais__hint">{t.focusHint}</p>
                </div>
                <div className="ais__chips">
                  {FOCUS_IDS.map((id) => (
                    <button
                      type="button"
                      key={id}
                      className={`ais__chip ${settings.focus.includes(id) ? 'is-on' : ''}`}
                      onClick={() => {
                        toggleFocus(id)
                        touch()
                      }}
                    >
                      {t.focus[id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ais__row">
                <div>
                  <label>{t.memory}</label>
                  <p className="ais__hint">{t.memoryHint}</p>
                </div>
                <Toggle on={settings.memory} onChange={(v) => put('memory', v)} label={t.memory} />
              </div>

              <span className="ais__divider" />

              <div className="ais__row">
                <div>
                  <label>{t.resetSettings}</label>
                  <p className="ais__hint">{t.resetHint}</p>
                </div>
                <button
                  type="button"
                  className="ais__btn"
                  onClick={() => {
                    setConfirmDialog({
                      title: t.resetSettings,
                      message: t.resetConfirm,
                      confirmLabel: t.resetBtn,
                      onConfirm: () => {
                        reset()
                        touch()
                      },
                    })
                  }}
                >
                  {t.resetBtn}
                </button>
              </div>
            </div>
          )}

          {section === 'usage' && (
            <div className="ais__pane">
              <div className="ais__usage-head">
                <div>
                  <h2 className="ais__h">{t.usageToday}</h2>
                  <p className="ais__hint">{AI_FREE_MODE ? 'استخدام غير محدود خلال فترة الإطلاق.' : t.usageReset}</p>
                </div>
                <span className={`ais__plan-badge is-${plan}`}>{limits.label}</span>
              </div>

              {AI_FREE_MODE ? (
                <div className="ais__usage-summary">
                  <strong>∞</strong>
                  <span>بلا أي حد للتوكنز أو الصور أو الملفات حالياً — كل الميزات مفعّلة.</span>
                </div>
              ) : (
                <>
                  <div className="ais__usage-summary">
                    <strong>{Math.min(100, Math.round((u.tokens_used / limits.tokens) * 100))}%</strong>
                    <span>{t.usagePercent(Math.min(100, Math.round((u.tokens_used / limits.tokens) * 100)))}</span>
                    <div className="ais__usage-track" aria-hidden="true">
                      <i style={{ width: `${Math.min(100, Math.round((u.tokens_used / limits.tokens) * 100))}%` }} />
                    </div>
                  </div>

                  <div className="ais__upgrade-card">
                    <strong>{t.usageUpgradeTitle}</strong>
                    <p>{t.usageUpgradeHint}</p>
                  </div>

                  <button type="button" className="ais__btn ais__btn--primary ais__btn--full" onClick={goUpgrade}>
                    {t.upgradeCta}
                  </button>
                </>
              )}
            </div>
          )}

          {section === 'capabilities' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.capsTitle}</h2>
              <p className="ais__hint ais__hint--top">{t.capsHint}</p>

              <div className="ais__row">
                <div>
                  <label>{t.voiceReply}</label>
                  <p className="ais__hint">{t.voiceReplyHint}</p>
                </div>
                <Toggle on={settings.voiceReply} onChange={(v) => put('voiceReply', v)} label={t.voiceReply} />
              </div>

              {settings.voiceReply && (
                <div className="ais__row">
                  <label>{t.voiceReader}</label>
                  <select
                    className="ais__input ais__input--sm"
                    value={settings.voice}
                    onChange={(e) => put('voice', e.target.value)}
                  >
                    {VOICE_IDS.map((id) => (
                      <option key={id} value={id}>
                        {t.voices[id]}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="ais__row">
                <div>
                  <label>{t.contextAware}</label>
                  <p className="ais__hint">{t.contextAwareHint}</p>
                </div>
                <Toggle on={settings.contextAware} onChange={(v) => put('contextAware', v)} label={t.contextAware} />
              </div>

              <div className="ais__row">
                <div>
                  <label>{t.platformSearch}</label>
                  <p className="ais__hint">{t.platformSearchHint}</p>
                </div>
                <Toggle
                  on={settings.platformSearch}
                  onChange={(v) => put('platformSearch', v)}
                  label={t.platformSearch}
                />
              </div>

              <span className="ais__divider" />

              <div className={`ais__row ${limits.live ? '' : 'is-locked'}`}>
                <div>
                  <label>
                    {t.liveCap}
                    {!limits.live && <span className="ais__lock">Pro+</span>}
                  </label>
                  <p className="ais__hint">{t.liveHint}</p>
                </div>
                {limits.live ? (
                  <span className="ais__on">{t.enabled}</span>
                ) : (
                  <button type="button" className="ais__btn ais__btn--ghost" onClick={goUpgrade}>
                    {t.upgradeShort}
                  </button>
                )}
              </div>

              <div className={`ais__row ${limits.video ? '' : 'is-locked'}`}>
                <div>
                  <label>
                    {t.videoCap}
                    {!limits.video && <span className="ais__lock">Pro+</span>}
                  </label>
                  <p className="ais__hint">{t.videoHint}</p>
                </div>
                {limits.video ? (
                  <span className="ais__on">{t.enabled}</span>
                ) : (
                  <button type="button" className="ais__btn ais__btn--ghost" onClick={goUpgrade}>
                    {t.upgradeShort}
                  </button>
                )}
              </div>
            </div>
          )}

          {section === 'privacy' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.privacy}</h2>

              <div className="ais__row">
                <div>
                  <label>{t.saveHistory}</label>
                  <p className="ais__hint">{t.saveHistoryHint}</p>
                </div>
                <Toggle on={settings.saveHistory} onChange={(v) => put('saveHistory', v)} label={t.saveHistory} />
              </div>

              <div className="ais__row">
                <div>
                  <label>{t.notifyUsage}</label>
                  <p className="ais__hint">{t.notifyUsageHint}</p>
                </div>
                <Toggle on={settings.notifyUsage} onChange={(v) => put('notifyUsage', v)} label={t.notifyUsage} />
              </div>

              <div className="ais__note ais__note--info">{t.privacyNote}</div>
            </div>
          )}

          {section === 'plan' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.currentPlan}</h2>

              <div className="ais__plan-card">
                <div className="ais__plan-top">
                  <span className={`ais__plan-badge is-${plan}`}>{limits.label}</span>
                  <button type="button" className="ais__btn ais__btn--primary" onClick={goUpgrade}>
                    {t.changePlan}
                  </button>
                </div>
                <ul className="ais__plan-list">
                  <li>{t.tokensDaily(limits.tokens)}</li>
                  <li>{t.imagesDaily(limits.images, limits.analysis)}</li>
                  <li>{t.filesDaily(limits.files)}</li>
                  <li className={limits.live ? '' : 'is-off'}>{t.liveAvail(limits.live)}</li>
                  <li className={limits.video ? '' : 'is-off'}>{t.videoAvail(limits.video)}</li>
                </ul>
              </div>

              <button
                type="button"
                className="ais__btn ais__btn--ghost ais__btn--full"
                onClick={() => {
                  onClose?.()
                  navigate('/pricing')
                }}
              >
                {t.membershipPlans}
              </button>
            </div>
          )}

          {section === 'data' && (
            <div className="ais__pane">
              <h2 className="ais__h">{t.myData}</h2>

              <div className="ais__row">
                <div>
                  <label>{t.exportChats}</label>
                  <p className="ais__hint">{t.exportHint}</p>
                </div>
                <button type="button" className="ais__btn ais__btn--ghost" onClick={exportChats}>
                  {t.exportBtn}
                </button>
              </div>

              <span className="ais__divider" />

              <div className="ais__row">
                <div>
                  <label className="ais__danger-label">{t.deleteAll}</label>
                  <p className="ais__hint">{t.deleteHint}</p>
                </div>
                <button type="button" className="ais__btn ais__btn--danger" onClick={clearAll}>
                  {t.deleteBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {confirmDialog && confirmDialog.variant === 'danger' && (
        <div className="ais__confirm-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeConfirmDialog()}>
          <div className="ais__confirm-box ais__confirm-box--icon">
            <div className="ais__confirm-icon ais__confirm-icon--danger">
              <WarningIcon size={22} />
            </div>
            <p className="ais__confirm-title">{confirmDialog.title}</p>
            <p className="ais__confirm-subtitle">{confirmDialog.message}</p>
            <button
              type="button"
              className="ais__confirm-btn ais__confirm-btn--danger ais__confirm-btn--full"
              onClick={() => {
                confirmDialog.onConfirm?.()
                closeConfirmDialog()
              }}
            >
              {confirmDialog.confirmLabel}
            </button>
            <button type="button" className="ais__confirm-text-btn" onClick={closeConfirmDialog}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {confirmDialog && confirmDialog.variant !== 'danger' && (
        <div className="ais__confirm-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeConfirmDialog()}>
          <div className="ais__confirm-box">
            <p className="ais__confirm-message">{confirmDialog.message}</p>
            <div className="ais__confirm-actions">
              <button type="button" className="ais__confirm-btn ais__confirm-btn--cancel" onClick={closeConfirmDialog}>
                {t.cancel}
              </button>
              <button
                type="button"
                className="ais__confirm-btn ais__confirm-btn--primary"
                onClick={() => {
                  confirmDialog.onConfirm?.()
                  closeConfirmDialog()
                }}
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AiSettings
