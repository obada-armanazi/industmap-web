import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CONVERSATIONS, getConversationById, translateArabicToEnglish } from '../../data/conversations'
import AppLoader from '../../components/AppLoader/AppLoader'
import './Messages.css'

const BackIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
    <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ImageIcon = () => (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none">
    <rect x="3" y="4" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="8.5" cy="9.5" r="1.6" stroke="currentColor" strokeWidth="1.6" />
    <path d="M4 17l5-5 4 4 3-3 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SendIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
    <path d="M21 3 3 10.5l7.2 2.8L13 20.5 21 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="m10.2 13.3 4.4-4.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
)

const TranslateIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none">
    <path d="M4 6h9M8.5 4v2.5c0 3.5-2 6-5 7.5M6 12c1.4 1.3 3 2 5 2M13 20l4-9 4 9M14.6 17h4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CheckIcon = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
    <path d="M2 8.5 5.5 12 14 3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TRANSITION_MS = 240

// فقاعة رسالة واحدة — مع دعم زر "ترجمة" (عربي → إنجليزي) وعرض الصورة إن وجدت،
// وأنيميشن دخول تدريجي (fade + slide) لكل رسالة لحالها بترتيب ظهورها
const MessageBubble = ({ m, index }) => {
  const [showTranslation, setShowTranslation] = useState(false)
  const isMine = m.from === 'me'

  return (
    <div
      className={`msg-thread__row ${isMine ? 'msg-thread__row--mine' : 'msg-thread__row--them'}`}
      style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
    >
      <div className={`msg-thread__bubble ${isMine ? 'is-mine' : 'is-them'}`}>
        {m.image && (
          <div className="msg-thread__image-wrap">
            <img src={m.image} alt="" className="msg-thread__image" />
          </div>
        )}
        {m.text && <p className="msg-thread__text">{m.text}</p>}

        {m.text && (
          <button
            type="button"
            className="msg-thread__translate-btn"
            onClick={() => setShowTranslation((v) => !v)}
          >
            <TranslateIcon />
            <span>{showTranslation ? 'إخفاء الترجمة' : 'ترجمة تلقائية للإنجليزية'}</span>
          </button>
        )}

        <div className={`msg-thread__translation ${showTranslation ? 'is-open' : ''}`}>
          <div className="msg-thread__translation-inner" dir="ltr">
            {translateArabicToEnglish(m.text)}
          </div>
        </div>

        <div className="msg-thread__meta">
          <span>{m.time}</span>
          {isMine && (
            <span className={`msg-thread__seen ${m.seen ? 'is-seen' : ''}`}>
              <CheckIcon />
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

const Messages = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [activeId, setActiveId] = useState(id || null)
  const [threadMessages, setThreadMessages] = useState([])
  const [input, setInput] = useState('')
  const [pendingImage, setPendingImage] = useState(null)
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef(null)
  const imageInputRef = useRef(null)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 420)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    setActiveId(id || null)
    const conv = id ? getConversationById(id) : null
    setThreadMessages(conv ? conv.messages : [])
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [threadMessages, isTyping])

  const goTo = (path) => {
    setLeaving(true)
    window.setTimeout(() => navigate(path), TRANSITION_MS)
  }

  const openConversation = (convId) => {
    goTo(`/messages/${convId}`)
  }

  const activeConversation = activeId ? getConversationById(activeId) : null

  const handleImagePick = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPendingImage(reader.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSend = (e) => {
    e?.preventDefault?.()
    if (!input.trim() && !pendingImage) return

    const newMsg = {
      id: `local-${threadMessages.length}-${input.length}`,
      from: 'me',
      text: input.trim(),
      time: new Intl.DateTimeFormat('ar', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
      image: pendingImage,
      seen: false,
    }
    setThreadMessages((prev) => [...prev, newMsg])
    setInput('')
    setPendingImage(null)

    // رد تلقائي وهمي (Demo) — بيظهر مؤشر "يكتب..." ثم رد قصير، حتى تحس المحادثة حية
    setIsTyping(true)
    window.setTimeout(() => {
      setIsTyping(false)
      setThreadMessages((prev) => [
        ...prev,
        {
          id: `auto-${prev.length}`,
          from: 'them',
          text: 'تم استلام رسالتكم، سنقوم بالرد التفصيلي خلال دقائق.',
          time: new Intl.DateTimeFormat('ar', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
          seen: true,
        },
      ])
    }, 1600)
  }

  if (loading) {
    return (
      <main className="messages-page messages-page__loader-wrap" dir="rtl">
        <AppLoader label="جاري تحميل المحادثات..." />
      </main>
    )
  }

  return (
    <main
      className={`messages-page ${leaving ? 'messages-page--leaving' : 'messages-page--entering'} ${activeId ? 'has-active' : ''}`}
      dir="rtl"
    >
      {/* ===== قائمة المحادثات (يمين) ===== */}
      <aside className="messages-page__list">
        <div className="messages-page__list-head">
          <button
            type="button"
            className="messages-page__back-link"
            onClick={() => { setLeaving(true); window.setTimeout(() => navigate(-1), TRANSITION_MS) }}
          >
            <BackIcon /> رجوع
          </button>
          <h1>الرسائل</h1>
        </div>

        <div className="messages-page__conv-list">
          {CONVERSATIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`messages-page__conv-item ${activeId === c.id ? 'is-active' : ''}`}
              onClick={() => openConversation(c.id)}
            >
              <span className="messages-page__avatar">
                {c.avatarLetter}
                {c.online && <i className="messages-page__online-dot" />}
              </span>
              <span className="messages-page__conv-info">
                <span className="messages-page__conv-top">
                  <b>{c.supplierName}</b>
                  <span className="messages-page__conv-time">{c.lastTime}</span>
                </span>
                <span className="messages-page__conv-bottom">
                  <span className="messages-page__conv-preview">{c.lastMessage}</span>
                  {c.unread > 0 && <span className="messages-page__unread-badge">{c.unread}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* ===== نافذة المحادثة النشطة (يسار) ===== */}
      <section className="messages-page__thread">
        {!activeConversation ? (
          <div className="messages-page__empty-state">
            <span className="messages-page__empty-icon">💬</span>
            <p>اختر محادثة من القائمة لبدء التواصل مع المورّد</p>
          </div>
        ) : (
          <>
            <header className="messages-page__thread-head">
              <button
                type="button"
                className="messages-page__thread-back"
                onClick={() => { setLeaving(true); window.setTimeout(() => navigate('/messages'), TRANSITION_MS) }}
                aria-label="رجوع لقائمة المحادثات"
              >
                <BackIcon />
              </button>
              <span className="messages-page__avatar messages-page__avatar--sm">
                {activeConversation.avatarLetter}
                {activeConversation.online && <i className="messages-page__online-dot" />}
              </span>
              <div className="messages-page__thread-head-info">
                <b>{activeConversation.supplierName}</b>
                <span>
                  {activeConversation.online ? 'متصل الآن' : 'غير متصل'} · {activeConversation.originCountry} {activeConversation.originFlag}
                </span>
              </div>
              <button
                type="button"
                className="messages-page__thread-product"
                onClick={() => goTo(`/product/${activeConversation.productId}`)}
              >
                <img src={activeConversation.productImage} alt="" />
                <span>{activeConversation.productName}</span>
              </button>
            </header>

            <div className="msg-thread">
              {threadMessages.map((m, i) => (
                <MessageBubble key={m.id} m={m} index={i} />
              ))}
              {isTyping && (
                <div className="msg-thread__row msg-thread__row--them">
                  <div className="msg-thread__bubble is-them msg-thread__bubble--typing">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form className="messages-page__composer" onSubmit={handleSend}>
              {pendingImage && (
                <div className="messages-page__pending-image">
                  <img src={pendingImage} alt="" />
                  <button type="button" onClick={() => setPendingImage(null)} aria-label="إزالة الصورة">×</button>
                </div>
              )}
              <div className="messages-page__composer-row">
                <input
                  type="file"
                  ref={imageInputRef}
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImagePick}
                />
                <button
                  type="button"
                  className="messages-page__icon-btn"
                  onClick={() => imageInputRef.current?.click()}
                  aria-label="إرفاق صورة"
                  title="إرفاق صورة"
                >
                  <ImageIcon />
                </button>
                <input
                  type="text"
                  className="messages-page__composer-input"
                  placeholder="اكتب رسالتك..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="messages-page__send-btn" aria-label="إرسال" disabled={!input.trim() && !pendingImage}>
                  <SendIcon />
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </main>
  )
}

export default Messages
