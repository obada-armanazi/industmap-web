import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useExpertChat } from '../../hooks/useExpertChat'
import VoiceMode from '../../components/VoiceMode/VoiceMode'
import {
  AudioWaveIcon,
  MicIcon,
  SendIcon,
  FileIcon,
  ImageIcon,
  CloseIcon,
  PlusIcon,
  LinkIcon,
  ReportIcon,
  ClipboardCheckIcon,
  BarChartIcon,
  SparkleIcon,
  ChatBubbleIcon,
  PinIcon,
  TrashIcon,
  DownloadIcon,
  ArrowLeftIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
} from '../../components/Icons/Icons'
import './Chat.css'

// إملاء صوتي (Dictation): بيحوّل كلامك لحظياً لنص جوا صندوق الكتابة (بدون ما يرسل تلقائياً)،
// عبر خاصية المتصفح المدمجة SpeechRecognition — منفصل تماماً عن وضع الصوت الكامل (VoiceMode).
const SpeechRecognitionAPI =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const dictationSupported = Boolean(SpeechRecognitionAPI)

const ATTACH_ACCEPT = '.pdf,.md,application/pdf,text/markdown'
const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,image/*'

const SUGGESTIONS = [
  { icon: ReportIcon, text: 'أنشئ تقريراً تنفيذياً لهذا الشهر' },
  { icon: ClipboardCheckIcon, text: 'هل يوجد نقص متوقع في المخزون؟' },
  { icon: BarChartIcon, text: 'حلّل أداء المصنع خلال آخر 30 يوماً' },
]

// بيحدد اتجاه سطر/فقرة حسب أول حرف قوي فيها (عربي = rtl، لاتيني = ltr) —
// مشان رد الخبير يظبط اتجاهه تلقائياً حتى لو كان فيه جمل إنجليزية جوا رد عربي أو العكس.
const LTR_CHAR = /[A-Za-z]/
const RTL_CHAR = new RegExp('[\\u0591-\\u07FF\\uFB1D-\\uFDFD\\uFE70-\\uFEFC]')
const detectDir = (text = '') => {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl'
    if (LTR_CHAR.test(ch)) return 'ltr'
  }
  return 'rtl'
}

// **نص عريض** جوا سطر — تحويل خفيف بدون مكتبة خارجية
const renderInline = (text, keyPrefix) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={`${keyPrefix}-${i}`}>{part}</span>
    )
  )
}

// تنسيق ردود الخبير (عناوين # ##، قوائم نقطية/مرقّمة، **عريض**) كنص عادي منسّق —
// بدون مكتبة markdown خارجية، مشان يطلع شكله متل ChatGPT بدل نص خام فيه ** و #.
// كل بلوك (فقرة/عنوان/عنصر قائمة) بياخد اتجاهه (rtl/ltr) لحاله حسب لغته.
const renderAssistantContent = (text) => {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let listBuffer = []
  let listType = null

  const flushList = () => {
    if (!listBuffer.length) return
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    const listDir = detectDir(listBuffer.join(' '))
    blocks.push(
      <Tag key={`list-${blocks.length}`} className="chat-page__md-list" dir={listDir}>
        {listBuffer.map((item, i) => (
          <li key={i} dir={detectDir(item)}>
            {renderInline(item, `li-${blocks.length}-${i}`)}
          </li>
        ))}
      </Tag>
    )
    listBuffer = []
    listType = null
  }

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      return
    }
    if (line.startsWith('## ')) {
      flushList()
      const content = line.slice(3)
      blocks.push(
        <h3 key={idx} className="chat-page__md-h3" dir={detectDir(content)}>
          {renderInline(content, `h3-${idx}`)}
        </h3>
      )
    } else if (line.startsWith('# ')) {
      flushList()
      const content = line.slice(2)
      blocks.push(
        <h2 key={idx} className="chat-page__md-h2" dir={detectDir(content)}>
          {renderInline(content, `h2-${idx}`)}
        </h2>
      )
    } else if (/^[-*]\s+/.test(line)) {
      if (listType !== 'ul') flushList()
      listType = 'ul'
      listBuffer.push(line.replace(/^[-*]\s+/, ''))
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType !== 'ol') flushList()
      listType = 'ol'
      listBuffer.push(line.replace(/^\d+\.\s+/, ''))
    } else {
      flushList()
      blocks.push(
        <p key={idx} className="chat-page__md-p" dir={detectDir(line)}>
          {renderInline(line, `p-${idx}`)}
        </p>
      )
    }
  })
  flushList()

  return blocks
}

// مؤقت لحين ربط الصفحة بنظام auth حقيقي — بيوضح اسم المستخدم ونوع حسابه بالواجهة فقط
const CURRENT_USER = { name: 'أحمد حسن', initials: 'أح', role: 'Factory' }

// بيحول مدة المكالمة الصوتية (بالثواني) لنص مقروء بالعربي، متل "٢٨ ثانية" أو "1:04"
const formatVoiceDuration = (seconds = 0) => {
  if (seconds < 60) return `${seconds} ثانية`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

const Chat = () => {
  const navigate = useNavigate()
  const {
    messages,
    input,
    setInput,
    loading,
    error,
    sendMessage,
    bottomRef,
    micSupported,
    isRecording,
    toggleRecording,
    isSpeaking,
    attachedFile,
    attachFile,
    attachImage,
    removeAttachedFile,
    attachError,
    resetConversation,
    conversationHistory,
    loadConversation,
    deleteConversation,
    togglePinConversation,
    historyNotice,
    conversationId,
    endVoiceSession,
    removeMessage,
  } = useExpertChat()

  // الحالة "الفارغة": ما في غير رسالة الترحيب، لسا المستخدم ما حكى.
  const isEmpty = messages.length <= 1

  const applySuggestion = (text) => setInput(text)

  // وضع الصوت الكامل (متل ChatGPT): دائرة متحركة، محادثة صوتية بحتة بدون كتابة.
  // كل رسالة متبادلة أثناء المكالمة بتنضاف عادي لسجل المحادثة (متل ChatGPT بالضبط)،
  // ولما تسكر وضع الصوت — إذا صار تبادل رسالة وحدة ع الأقل — بيظهر كرت "انتهت المحادثة الصوتية".
  const [voiceModeOpen, setVoiceModeOpen] = useState(false)
  const voiceSessionRef = useRef(null)
  const openVoiceMode = () => {
    voiceSessionRef.current = { startedAt: Date.now(), initialMessageCount: messages.length }
    setVoiceModeOpen(true)
  }
  const closeVoiceMode = () => {
    if (isRecording) toggleRecording() // يوقف التسجيل إذا كان شغال قبل ما نطلع من الوضع
    setVoiceModeOpen(false)

    const session = voiceSessionRef.current
    voiceSessionRef.current = null
    if (session && messages.length > session.initialMessageCount) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000))
      endVoiceSession(durationSeconds)
    }
  }

  // صندوق تكبير الصور المولّدة (متل ChatGPT) — يفتح لما تضغط على الصورة بالشات
  const [lightboxImage, setLightboxImage] = useState(null)
  const closeLightbox = () => setLightboxImage(null)
  const downloadLightboxImage = () => {
    if (!lightboxImage) return
    const link = document.createElement('a')
    link.href = lightboxImage.src
    link.download = lightboxImage.name || 'industmap-expert-image.png'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
  useEffect(() => {
    if (!lightboxImage) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [lightboxImage])

  const fileInputRef = useRef(null)
  const imageInputRef = useRef(null)
  const [attachMenuOpen, setAttachMenuOpen] = useState(false)

  const openFilePicker = () => {
    setAttachMenuOpen(false)
    fileInputRef.current?.click()
  }
  const openImagePicker = () => {
    setAttachMenuOpen(false)
    imageInputRef.current?.click()
  }
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) attachFile(file)
    e.target.value = '' // يسمح تختار نفس الملف مرتين متتاليتين لو حبيت
  }
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) attachImage(file)
    e.target.value = ''
  }

  // إملاء صوتي: يكتب اللي بتحكيه داخل صندوق النص لحظياً، وانت تراجعه وترسله يدوياً
  const [isDictating, setIsDictating] = useState(false)
  const recognitionRef = useRef(null)

  const toggleDictation = () => {
    if (!dictationSupported || loading) return

    if (isDictating) {
      recognitionRef.current?.stop()
      return
    }

    const recognition = new SpeechRecognitionAPI()
    recognition.lang = 'ar-SA'
    recognition.continuous = true
    recognition.interimResults = true

    let confirmedText = input ? `${input} ` : ''

    recognition.onresult = (e) => {
      let finalChunk = ''
      let interimChunk = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0].transcript
        if (e.results[i].isFinal) finalChunk += chunk
        else interimChunk += chunk
      }
      if (finalChunk) confirmedText += `${finalChunk} `
      setInput(confirmedText + interimChunk)
    }

    recognition.onerror = () => setIsDictating(false)
    recognition.onend = () => setIsDictating(false)

    recognitionRef.current = recognition
    recognition.start()
    setIsDictating(true)
  }

  useEffect(() => {
    return () => recognitionRef.current?.stop()
  }, [])

  // سكّر قائمة الإرفاق لو ضغط المستخدم بأي مكان تاني بالصفحة
  const attachWrapRef = useRef(null)
  useEffect(() => {
    if (!attachMenuOpen) return
    const handleClickOutside = (e) => {
      if (attachWrapRef.current && !attachWrapRef.current.contains(e.target)) {
        setAttachMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [attachMenuOpen])

  const renderAttachmentChip = () =>
    attachedFile && (
      <div className="chat-page__attachment-chip">
        {attachedFile.type === 'image' ? (
          <img
            src={`data:${attachedFile.mimeType};base64,${attachedFile.base64}`}
            alt={attachedFile.name}
            className="chat-page__attachment-thumb"
          />
        ) : (
          <FileIcon size={14} />
        )}
        <span>{attachedFile.name}</span>
        <button type="button" onClick={removeAttachedFile} aria-label="إزالة المرفق">
          <CloseIcon size={12} />
        </button>
      </div>
    )

  return (
    <div className="chat-page" dir="rtl">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={ATTACH_ACCEPT}
        style={{ display: 'none' }}
      />
      <input
        type="file"
        ref={imageInputRef}
        onChange={handleImageChange}
        accept={IMAGE_ACCEPT}
        style={{ display: 'none' }}
      />

      {/* ===== الشريط الجانبي (يمين الصفحة) ===== */}
      <aside className="chat-page__sidebar">
        <div className="chat-page__sidebar-top">
          <div className="chat-page__brand">
            <span className="chat-page__brand-name">INDUSTMAP</span>
            <span className="chat-page__brand-sub">IndustChat</span>
          </div>
          <button
            type="button"
            className="chat-page__brand-icon"
            onClick={() => navigate(-1)}
            aria-label="رجوع"
            title="رجوع"
          >
            <ChatBubbleIcon size={16} />
          </button>
        </div>

        <button type="button" className="chat-page__new-chat" onClick={resetConversation}>
          <PlusIcon size={15} />
          <span>محادثة جديدة</span>
        </button>

        <div className="chat-page__sidebar-section">
          <span className="chat-page__sidebar-section-title">المحادثات الحالية</span>
          {historyNotice && <p className="chat-page__history-notice">{historyNotice}</p>}
          {conversationHistory.length === 0 ? (
            <p className="chat-page__sidebar-empty">محادثاتك هتظهر هنا</p>
          ) : (
            <div className="chat-page__history-list">
              {conversationHistory.map((c) => (
                <div
                  key={c.id}
                  className={`chat-page__history-item ${c.id === conversationId ? 'is-active' : ''} ${c.pinned ? 'is-pinned' : ''}`}
                >
                  <button
                    type="button"
                    className="chat-page__history-item-btn"
                    onClick={() => loadConversation(c.id)}
                    title={c.title}
                  >
                    {c.pinned && <PinIcon size={12} className="chat-page__history-pin-mark" />}
                    <span>{c.title}</span>
                  </button>
                  <div className="chat-page__history-item-actions">
                    <button
                      type="button"
                      className={`chat-page__history-action ${c.pinned ? 'is-active' : ''}`}
                      onClick={() => togglePinConversation(c.id)}
                      title={c.pinned ? 'إلغاء التثبيت' : 'تثبيت المحادثة'}
                      aria-label={c.pinned ? 'إلغاء التثبيت' : 'تثبيت المحادثة'}
                    >
                      <PinIcon size={13} />
                    </button>
                    <button
                      type="button"
                      className="chat-page__history-action chat-page__history-action--danger"
                      onClick={() => {
                        if (window.confirm('حذف هاي المحادثة نهائياً؟')) deleteConversation(c.id)
                      }}
                      title="حذف المحادثة"
                      aria-label="حذف المحادثة"
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="chat-page__sidebar-footer">
          <div className="chat-page__sidebar-user">
            <span className="chat-page__user-avatar">{CURRENT_USER.initials}</span>
            <span className="chat-page__user-name">{CURRENT_USER.name}</span>
            <span className="chat-page__user-role">{CURRENT_USER.role}</span>
          </div>
        </div>
      </aside>

      {/* ===== المحتوى الرئيسي (يسار الصفحة) ===== */}
      <div className="chat-page__main">
        <div className="chat-page__waves" aria-hidden="true" />

        {isEmpty ? (
          <main className="chat-page__hero">
            <div className="chat-page__hero-icon">
              <ChatBubbleIcon size={26} />
              <SparkleIcon size={16} className="chat-page__hero-icon-sparkle" />
            </div>
            <h1 className="chat-page__hero-title">
              مرحباً، {CURRENT_USER.name.split(' ')[0]} — كيف يمكنني مساعدتك اليوم؟
            </h1>
            <p className="chat-page__hero-subtitle">
              اطرح سؤالاً حول أداء أعمالك، أو اطلب تحليلاً، أو أنشئ تقريراً اعتماداً على بياناتك.
            </p>

            <div className="chat-page__suggestions">
              {SUGGESTIONS.map((s) => {
                const Icon = s.icon
                return (
                  <button
                    key={s.text}
                    type="button"
                    className="chat-page__suggestion-pill"
                    onClick={() => applySuggestion(s.text)}
                  >
                    <Icon size={15} />
                    <span>{s.text}</span>
                  </button>
                )
              })}
            </div>

            {(error || attachError) && <div className="chat-page__error">{error || attachError}</div>}
          </main>
        ) : (
          <main className="chat-page__body">
            <div className="chat-page__thread">
              {messages.map((m, i) =>
                m.kind === 'voice-ended' ? (
                  <div key={m.id ?? i} className="chat-page__voice-ended-card" dir="rtl">
                    <div className="chat-page__voice-ended-info">
                      <span className="chat-page__voice-ended-icon">
                        <AudioWaveIcon size={16} />
                      </span>
                      <div>
                        <div className="chat-page__voice-ended-title">انتهت المحادثة الصوتية</div>
                        <div className="chat-page__voice-ended-duration">
                          {formatVoiceDuration(m.duration)}
                        </div>
                      </div>
                    </div>
                    <div className="chat-page__voice-ended-actions">
                      <button type="button" aria-label="إعجاب بالمكالمة">
                        <ThumbsUpIcon size={15} />
                      </button>
                      <button type="button" aria-label="عدم إعجاب بالمكالمة">
                        <ThumbsDownIcon size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="إخفاء"
                        onClick={() => removeMessage(m.id)}
                      >
                        <CloseIcon size={13} />
                      </button>
                    </div>
                  </div>
                ) : m.role === 'assistant' ? (
                  <div key={i} className="chat-page__assistant-text" dir={detectDir(m.content)}>
                    {m.attachmentName && (
                      <div className="chat-page__bubble-attachment">
                        <FileIcon size={13} />
                        <span>{m.attachmentName}</span>
                      </div>
                    )}
                    {renderAssistantContent(m.content)}
                    {m.imageBase64 && (
                      <button
                        type="button"
                        className="chat-page__generated-image-wrap"
                        onClick={() =>
                          setLightboxImage({
                            src: `data:${m.imageMimeType || 'image/png'};base64,${m.imageBase64}`,
                            name: 'industmap-expert-image.png',
                          })
                        }
                        aria-label="تكبير الصورة"
                      >
                        <img
                          src={`data:${m.imageMimeType || 'image/png'};base64,${m.imageBase64}`}
                          alt="صورة تم توليدها بواسطة الخبير الصناعي"
                          className="chat-page__generated-image"
                        />
                      </button>
                    )}
                  </div>
                ) : (
                  <div key={i} className="chat-page__row chat-page__row--user">
                    <div className="chat-page__bubble chat-page__bubble--user">
                      {m.attachmentName && m.attachmentType === 'image' ? (
                        <img
                          src={m.attachmentPreview}
                          alt={m.attachmentName}
                          className="chat-page__bubble-thumb"
                        />
                      ) : (
                        m.attachmentName && (
                          <div className="chat-page__bubble-attachment">
                            <FileIcon size={13} />
                            <span>{m.attachmentName}</span>
                          </div>
                        )
                      )}
                      {m.content}
                    </div>
                  </div>
                )
              )}

              {loading && (
                <div className="chat-page__assistant-text chat-page__assistant-text--loading">
                  <span className="chat-page__typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              )}

              {(error || attachError) && (
                <div className="chat-page__error">{error || attachError}</div>
              )}

              <div ref={bottomRef} />
            </div>
          </main>
        )}

        {/* ===== شريط الكتابة السفلي — موحّد لكل الحالات، متل التصميم المرجعي ===== */}
        <div className="chat-page__composer">
          {renderAttachmentChip()}
          <form className="chat-page__input-bar" dir="ltr" onSubmit={sendMessage}>
            {input.trim() || attachedFile ? (
              <button
                type="submit"
                className="chat-page__send-circle"
                disabled={loading}
                aria-label="إرسال"
              >
                <SendIcon size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="chat-page__send-circle"
                onClick={openVoiceMode}
                disabled={loading || !micSupported}
                title="وضع الصوت الكامل"
                aria-label="وضع الصوت الكامل"
              >
                <AudioWaveIcon size={17} />
              </button>
            )}

            <input
              type="text"
              dir="rtl"
              className="chat-page__composer-input"
              placeholder={isDictating ? 'عم نسمعك...' : 'اسأل عن مبيعات، مخزون، موردين، أو أي رقم فى بياناتك...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />

            {dictationSupported && (
              <button
                type="button"
                className={`chat-page__composer-icon-btn ${isDictating ? 'is-listening' : ''}`}
                onClick={toggleDictation}
                title="إملاء صوتي"
                aria-label="إملاء صوتي"
                disabled={loading}
              >
                <MicIcon size={16} />
              </button>
            )}

            <div className="chat-page__attach-wrap" ref={attachWrapRef}>
              <button
                type="button"
                className="chat-page__composer-icon-btn"
                onClick={() => setAttachMenuOpen((v) => !v)}
                title="إرفاق ملف أو صورة"
                aria-label="إرفاق ملف أو صورة"
                disabled={loading}
              >
                <LinkIcon size={16} />
              </button>
              {attachMenuOpen && (
                <div className="chat-page__attach-menu" dir="rtl">
                  <button type="button" onClick={openFilePicker}>
                    <FileIcon size={15} />
                    <span>رفع ملف (PDF / MD)</span>
                  </button>
                  <button type="button" onClick={openImagePicker}>
                    <ImageIcon size={15} />
                    <span>رفع صورة</span>
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {voiceModeOpen && (
        <VoiceMode
          isRecording={isRecording}
          loading={loading}
          isSpeaking={isSpeaking}
          toggleRecording={toggleRecording}
          onClose={closeVoiceMode}
        />
      )}

      {lightboxImage && (
        <div className="chat-page__lightbox" dir="ltr" onClick={closeLightbox}>
          <div className="chat-page__lightbox-actions">
            <button
              type="button"
              className="chat-page__lightbox-btn"
              onClick={(e) => {
                e.stopPropagation()
                downloadLightboxImage()
              }}
              aria-label="تنزيل الصورة"
              title="تنزيل الصورة"
            >
              <DownloadIcon size={19} />
            </button>
            <button
              type="button"
              className="chat-page__lightbox-btn"
              onClick={(e) => {
                e.stopPropagation()
                closeLightbox()
              }}
              aria-label="رجوع"
              title="رجوع"
            >
              <ArrowLeftIcon size={19} />
            </button>
          </div>
          <img
            src={lightboxImage.src}
            alt="صورة مكبّرة"
            className="chat-page__lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}

export default Chat
