import { useEffect, useRef, useState } from 'react'
import { router } from '../../routes'
import { useExpertChat } from '../../hooks/useExpertChat'
import {
  MicIcon,
  StopIcon,
  Volume2Icon,
  VolumeXIcon,
  CloseIcon,
  ExpandIcon,
  ChatBubbleIcon,
  SendIcon,
  PaperclipIcon,
  FileIcon,
  ArrowUpIcon,
  MailIcon,
} from '../Icons/Icons'
import './ChatWidget.css'

const ATTACH_ACCEPT = '.pdf,.md,application/pdf,text/markdown'

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  // ملاحظة: ChatWidget موجود برا الـ RouterProvider بـ App.jsx، فـ useNavigate ما بيشتغل هون
  // (لازم يكون جوا الـ Router context). لهيك بنستخدم تنقّل عادي بالمتصفح.
  const goToFullChat = () => {
    window.location.href = '/chat'
  }
  const goToMessages = () => {
    window.location.href = '/messages'
  }
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // زر "الرجوع للأعلى" — يظهر بس بعد ما المستخدم ينزل بالصفحة (متل نفس السلوك بـ Alibaba)
  const [showBackToTop, setShowBackToTop] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 320)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const {
    messages,
    input,
    setInput,
    loading,
    error,
    sendMessage,
    bottomRef,
    micSupported,
    ttsSupported,
    isRecording,
    toggleRecording,
    voiceReplyEnabled,
    toggleVoiceReply,
    attachedFile,
    attachFile,
    removeAttachedFile,
    attachError,
  } = useExpertChat()

  const fileInputRef = useRef(null)
  const openFilePicker = () => fileInputRef.current?.click()
  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) attachFile(file)
    e.target.value = ''
  }

  // ChatWidget برا الـ RouterProvider، فما فينا نستخدم useLocation — بنتابع الـ router
  // مباشرة عشان نخفي الزر العائم لما نكون أصلاً بصفحة الشات الكاملة (/chat).
  const [pathname, setPathname] = useState(router.state.location.pathname)
  useEffect(() => {
    const unsubscribe = router.subscribe((state) => setPathname(state.location.pathname))
    return unsubscribe
  }, [])

  if (pathname.startsWith('/chat')) return null

  return (
    <div className="chat-widget" dir="rtl">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={ATTACH_ACCEPT}
        style={{ display: 'none' }}
      />
      {isOpen && (
        <div className="chat-widget__panel">
          <div className="chat-widget__header">
            <span>الخبير الصناعي</span>
            <div className="chat-widget__header-actions">
              {ttsSupported && (
                <button
                  type="button"
                  className={`chat-widget__voice-toggle ${voiceReplyEnabled ? 'is-active' : ''}`}
                  onClick={toggleVoiceReply}
                  title={voiceReplyEnabled ? 'إيقاف قراءة الردود صوتياً' : 'تفعيل قراءة الردود صوتياً'}
                >
                  {voiceReplyEnabled ? <Volume2Icon /> : <VolumeXIcon />}
                </button>
              )}
              <button
                type="button"
                className="chat-widget__expand"
                onClick={goToFullChat}
                aria-label="فتح صفحة الشات الكاملة"
                title="فتح بصفحة كاملة"
              >
                <ExpandIcon />
              </button>
              <button
                type="button"
                className="chat-widget__close"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="chat-widget__messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-widget__row chat-widget__row--${m.role}`}>
                <div className={`chat-widget__bubble chat-widget__bubble--${m.role}`}>
                  {m.attachmentName && (
                    <div className="chat-widget__bubble-attachment">
                      <FileIcon size={12} />
                      <span>{m.attachmentName}</span>
                    </div>
                  )}
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-widget__row chat-widget__row--assistant">
                <div className="chat-widget__bubble chat-widget__bubble--assistant">
                  بيكتب...
                </div>
              </div>
            )}

            {(error || attachError) && (
              <div className="chat-widget__error">{error || attachError}</div>
            )}

            <div ref={bottomRef} />
          </div>

          {attachedFile && (
            <div className="chat-widget__attachment-chip">
              <FileIcon size={13} />
              <span>{attachedFile.name}</span>
              <button type="button" onClick={removeAttachedFile} aria-label="إزالة الملف">
                <CloseIcon size={12} />
              </button>
            </div>
          )}

          <form className="chat-widget__input-row" onSubmit={sendMessage}>
            <button
              type="button"
              className="chat-widget__attach"
              onClick={openFilePicker}
              title="أرفق ملف PDF أو Markdown"
              aria-label="إرفاق ملف"
              disabled={loading}
            >
              <PaperclipIcon size={16} />
            </button>
            {micSupported && (
              <button
                type="button"
                className={`chat-widget__mic ${isRecording ? 'is-listening' : ''}`}
                onClick={toggleRecording}
                title={isRecording ? 'إيقاف التسجيل وإرسال' : 'اسأل بصوتك (متل GPT)'}
                aria-label="مكالمة صوتية"
                disabled={loading}
              >
                {isRecording ? <StopIcon /> : <MicIcon />}
              </button>
            )}
            <input
              type="text"
              className="chat-widget__input"
              placeholder={isRecording ? 'عم نسجّل صوتك...' : 'اكتب سؤالك عن الصناعة هون...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading || isRecording}
            />
            <button
              type="submit"
              className="chat-widget__send"
              disabled={loading || (!input.trim() && !attachedFile)}
            >
              <SendIcon size={16} />
              <span>إرسال</span>
            </button>
          </form>
        </div>
      )}

      {!isOpen && (
        <div className="chat-widget__quick-rail" role="navigation" aria-label="روابط سريعة">
          <button type="button" className="chat-widget__quick-item" onClick={goToMessages}>
            <MailIcon size={20} />
            <span>محادثاتي</span>
          </button>
          {showBackToTop && (
            <button type="button" className="chat-widget__quick-item" onClick={scrollToTop}>
              <ArrowUpIcon size={20} />
              <span>الأعلى</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        className="chat-widget__toggle"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="الخبير الصناعي"
      >
        {isOpen ? <CloseIcon size={24} /> : <ChatBubbleIcon size={24} />}
        {!isOpen && <span>اسأل خبير AI</span>}
      </button>
    </div>
  )
}

export default ChatWidget
