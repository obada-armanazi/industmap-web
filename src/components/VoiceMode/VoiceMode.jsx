import { useEffect } from 'react'
import { CloseIcon, MicIcon, StopIcon } from '../Icons/Icons'
import './VoiceMode.css'

// شاشة "وضع الصوت" الكاملة — متل ChatGPT: دائرة متحركة بتكبر وتصغر وتغيّر ألوانها
// حسب الحالة (بتسمع / عم يفكر / عم يحكي)، بدون أي كتابة، محادثة صوتية بحتة.
const VoiceMode = ({ isRecording, loading, isSpeaking, toggleRecording, onClose }) => {
  const status = isSpeaking ? 'speaking' : loading ? 'thinking' : isRecording ? 'listening' : 'idle'

  const statusLabel = {
    speaking: 'الخبير عم يحكي...',
    thinking: 'عم يفكر...',
    listening: 'بسمعك...',
    idle: 'دوس على المايك تحكي',
  }[status]

  // فتح وضع الصوت بيبلش تسجيل تلقائياً لو لسا مش مسجّل ولا في رد جاري
  useEffect(() => {
    if (!isRecording && !loading && !isSpeaking) {
      toggleRecording()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="voice-mode" dir="rtl">
      <button type="button" className="voice-mode__close" onClick={onClose} aria-label="إغلاق وضع الصوت">
        <CloseIcon size={20} />
      </button>

      <div className={`voice-mode__orb voice-mode__orb--${status}`}>
        <div className="voice-mode__orb-core" />
      </div>

      <p className="voice-mode__status">{statusLabel}</p>

      <button
        type="button"
        className={`voice-mode__mic ${isRecording ? 'is-listening' : ''}`}
        onClick={toggleRecording}
        disabled={loading || isSpeaking}
        aria-label={isRecording ? 'إيقاف التسجيل' : 'ابدأ الكلام'}
      >
        {isRecording ? <StopIcon size={26} /> : <MicIcon size={26} />}
      </button>
    </div>
  )
}

export default VoiceMode
