import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAiSettings } from '../../hooks/useAiSettings'
import { getAiCopy } from '../../hooks/aiCopy'
import './AiAccountMenu.css'

/**
 * قائمة حساب IndustChat — بنمط قائمة Claude.
 *
 * بتنفتح بالضغط على اسم المستخدم بأسفل السايدبار.
 *
 * ⚠️ Demo: بيانات المستخدم والباقة تجي من props (حالياً ثوابت بـ Chat.jsx).
 * بالإطلاق: GET /api/ai/session-init
 */

const I = {
  settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9v0a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  ),
  usage: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  ),
  globe: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18" />
    </svg>
  ),
  help: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.5a2.5 2.5 0 014.7 1.1c0 1.7-2.4 2.1-2.4 3.9" />
      <path d="M12 17.5h.01" />
    </svg>
  ),
  feedback: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0112 3a8.5 8.5 0 019 8.5z" />
      <path d="M12 8v4M12 15h.01" />
    </svg>
  ),
  upgrade: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l2.2 5.2 5.6.5-4.2 3.7 1.2 5.5L12 15l-4.8 2.9 1.2-5.5L4.2 8.7l5.6-.5L12 3z" />
    </svg>
  ),
  plans: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3 10h18M7 15h4" />
    </svg>
  ),
  logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" />
      <path d="M10 16l-4-4 4-4M6 12h12" />
    </svg>
  ),
  check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l5 5 9-10" />
    </svg>
  ),
  chevron: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  ),
}

const AiAccountMenu = ({ user, plan, role, email, onOpenSettings, onOpenUsage, onLogout }) => {
  const navigate = useNavigate()
  const { settings, set } = useAiSettings()
  const t = getAiCopy(settings.language)
  const [open, setOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
        setLangOpen(false)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setLangOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (fn) => {
    setOpen(false)
    setLangOpen(false)
    fn?.()
  }

  const planLabel = plan && plan !== 'free' ? plan.charAt(0).toUpperCase() + plan.slice(1) : null

  return (
    <div className="aim" ref={ref}>
      <button
        type="button"
        className={`aim__trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {user.avatar ? (
          <img className="aim__avatar aim__avatar--img" src={user.avatar} alt="" />
        ) : (
          <span className="aim__avatar">{user.initials}</span>
        )}
        <span className="aim__id">
          <span className="aim__name">{user.name}</span>
          {planLabel && <span className="aim__plan">· {planLabel}</span>}
        </span>
        <span className="aim__caret">
          <I.chevron />
        </span>
      </button>

      {open && (
        <div className="aim__menu" role="menu">
          <div className="aim__head">
            <span className="aim__email">{email}</span>
            {role && <span className="aim__role">{role}</span>}
          </div>

          <button type="button" className="aim__item" onClick={() => go(onOpenSettings)}>
            <I.settings />
            <span>{t.settings}</span>
            <kbd className="aim__kbd">Ctrl+,</kbd>
          </button>

          <button type="button" className="aim__item" onClick={() => go(onOpenUsage)}>
            <I.usage />
            <span>{t.usage}</span>
          </button>

          <div className="aim__sub">
            <button
              type="button"
              className={`aim__item ${langOpen ? 'is-active' : ''}`}
              onClick={() => setLangOpen((v) => !v)}
            >
              <I.globe />
              <span>{t.language}</span>
              <span className={`aim__sub-caret ${langOpen ? 'is-open' : ''}`}>
                <I.chevron />
              </span>
            </button>
            {langOpen && (
              <div className="aim__sub-menu">
                {[
                  { id: 'ar', label: t.langAr },
                  { id: 'en', label: t.langEn },
                ].map((l) => (
                  <button
                    type="button"
                    key={l.id}
                    className="aim__item aim__item--sub"
                    onClick={() => {
                      set('language', l.id)
                      setLangOpen(false)
                    }}
                  >
                    <span className="aim__tick">{settings.language === l.id && <I.check />}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" className="aim__item" onClick={() => go(() => navigate('/features'))}>
            <I.help />
            <span>{t.help}</span>
          </button>

          <button
            type="button"
            className="aim__item"
            onClick={() =>
              go(() => {
                window.location.href =
                  'mailto:info@teknovex.io?subject=' + encodeURIComponent('ملاحظات على IndustChat')
              })
            }
          >
            <I.feedback />
            <span>{t.feedback}</span>
          </button>

          <span className="aim__sep" />

          <button
            type="button"
            className="aim__item aim__item--accent"
            onClick={() => go(() => navigate('/account/subscription'))}
          >
            <I.upgrade />
            <span>{t.upgrade}</span>
          </button>

          <button type="button" className="aim__item" onClick={() => go(() => navigate('/pricing'))}>
            <I.plans />
            <span>{t.platformPlans}</span>
          </button>

          <span className="aim__sep" />

          <button type="button" className="aim__item aim__item--danger" onClick={() => go(onLogout)}>
            <I.logout />
            <span>{t.logout}</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default AiAccountMenu
