import { useEffect } from 'react'
import { CloseIcon, MicIcon, StopIcon, CameraIcon } from '../Icons/Icons'
import expertAvatar from '../../assets/expert-avatar.png'
import './VoiceMode.css'

// شاشة "وضع الصوت" الكاملة — متل ChatGPT: سجل آخر تبادل بالأعلى (شفاف)، صورة الخبير
// (أفاتار بفريم دائري بيتحرك حسب الحالة) بالنص، حالة الاستماع + موجة صوتية تحتها،
// وشريط أزرار دائرية بالأسفل.
const VoiceMode = ({ messages = [], isRecording, loading, isSpeaking, toggleRecording, onClose, onOpenCamera }) => {
  const status = isSpeaking ? 'speaking' : loading ? 'thinking' : isRecording ? 'listening' : 'idle'

  const statusLabel = {
    speaking: 'الخبير عم يحكي...',
    thinking: 'عم يفكر...',
    listening: 'جاري الاستماع...',
    idle: 'دوس على المايك تحكي',
  }[status]

  // آخر تبادل (سؤال + رد) بيظهر خلف الأفاتار متل الشاشة المرجعية — بدون رسالة الترحيب
  // ولا كروت النظام (متل "انتهت المحادثة الصوتية")
  const recentExchange = messages.filter((m) => m.role === 'user' || m.role === 'assistant').slice(-4)

  // فتح وضع الصوت بيبلش تسجيل تلقائياً لو لسا مش مسجّل ولا في رد جاري
  useEffect(() => {
    if (!isRecording && !loading && !isSpeaking) {
      toggleRecording()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="voice-mode" dir="rtl">
      <div className="voice-mode__waves" aria-hidden="true" />

      {/* شارة "مكالمة صوتية مباشرة" وسط أعلى الشاشة */}
      <div className="voice-mode__badge">
        <span className="voice-mode__badge-dot" />
        <span>مكالمة صوتية مباشرة</span>
      </div>

      {/* صورة الخبير بفريم دائري — بتنبض وقت الحكي مع موجات اهتزاز حواليها */}
      <div className={`voice-mode__avatar voice-mode__avatar--${status}`}>
        <span className="voice-mode__ripple voice-mode__ripple--1" aria-hidden="true" />
        <span className="voice-mode__ripple voice-mode__ripple--2" aria-hidden="true" />
        <span className="voice-mode__ripple voice-mode__ripple--3" aria-hidden="true" />
        <div className="voice-mode__avatar-frame">
          <img src={expertAvatar} alt="الخبير الصناعي" className="voice-mode__avatar-img" />
        </div>
      </div>

      <p className="voice-mode__status">
        <span className="voice-mode__status-dot" />
        {statusLabel}
      </p>

      {/* مؤشر موجة صوتية صغير تحت الحالة مباشرة — بيتحرك وقت الاستماع/الحكي */}
      <div
        className={`voice-mode__wave ${status === 'listening' || status === 'speaking' ? 'is-active' : ''}`}
        aria-hidden="true"
      >
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>

      {/* سجل المحادثة الجارية — تحت المؤشر مباشرة، قابل للتمرير */}
      {recentExchange.length > 0 && (
        <div className="voice-mode__transcript">
          {recentExchange.map((m, i) => (
            <div
              key={m.id ?? i}
              className={`voice-mode__transcript-row voice-mode__transcript-row--${m.role}`}
            >
              <span className="voice-mode__transcript-name">
                {m.role === 'user' ? 'أحمد' : 'IndustChat'}
                {m.role === 'assistant' && <span className="voice-mode__transcript-name-dot" />}
              </span>
              <p className="voice-mode__transcript-text">{m.content}</p>
            </div>
          ))}
        </div>
      )}

      {/* شريط التحكم السفلي — أزرار دائرية متل المرجع */}
      <div className="voice-mode__controls">
        <button
          type="button"
          className="voice-mode__ctrl"
          onClick={onOpenCamera}
          title="التقاط صورة أو فيديو للتحليل"
          aria-label="فتح الكاميرا"
        >
          <CameraIcon size={20} />
        </button>

        <button
          type="button"
          className={`voice-mode__ctrl voice-mode__ctrl--mic ${isRecording ? 'is-listening' : ''}`}
          onClick={toggleRecording}
          disabled={loading || isSpeaking}
          aria-label={isRecording ? 'إيقاف التسجيل' : 'ابدأ الكلام'}
        >
          {isRecording ? <StopIcon size={20} /> : <MicIcon size={20} />}
        </button>

        <button
          type="button"
          className="voice-mode__ctrl voice-mode__ctrl--close"
          onClick={onClose}
          aria-label="إغلاق وضع الصوت"
        >
          <CloseIcon size={20} />
        </button>
      </div>
    </div>
  )
}

export default VoiceMode
