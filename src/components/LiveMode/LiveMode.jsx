import { useCallback, useEffect, useRef, useState } from 'react'
import { CloseIcon, MicIcon, StopIcon, RetakeIcon, SparkleIcon, Volume2Icon, VolumeXIcon } from '../Icons/Icons'
import './LiveMode.css'

/**
 * ===== الجلسة الحية — Live Camera / Screen Share =====
 *
 * بتشتغل بشكل مستمر: كل بضع ثواني بتلقط frame من البث وبتبعتها للتحليل،
 * والرد بيظهر كتعليق حي فوق الفيديو (وبينحكى صوتياً إذا الصوت مفعّل).
 *
 * الفرق عن CameraMode القديم: هداك بيصوّر لقطة ويقف — هاد بث متواصل.
 *
 * @param {'camera'|'screen'} source
 * @param {(base64, opts) => Promise} onFrame   تحليل لقطة (من useExpertChat)
 * @param {(summary) => void} onEnd             ملخّص الجلسة عند الإنهاء
 * @param {() => void} onClose
 */

const INTERVALS = [
  { id: 3, label: 'سريع · كل 3 ثوانٍ' },
  { id: 6, label: 'متوازن · كل 6 ثوانٍ' },
  { id: 12, label: 'اقتصادي · كل 12 ثانية' },
]

const FRAME_MAX_DIM = 1024 // أصغر من لقطة الشات — لأن الإرسال متكرر
const MAX_NOTES = 40

const LiveMode = ({ source = 'camera', onFrame, onEnd, onClose }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const tickRef = useRef(null)
  const abortRef = useRef(null)
  const busyRef = useRef(false)
  const notesRef = useRef([])
  const lastFrameRef = useRef(null)
  const recognitionRef = useRef(null)

  const [error, setError] = useState(null)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [interval, setIntervalSec] = useState(6)
  const [voiceOn, setVoiceOn] = useState(true)
  const [seconds, setSeconds] = useState(0)
  const [analyzing, setAnalyzing] = useState(false)
  const [caption, setCaption] = useState(null) // { text, alert }
  const [notes, setNotes] = useState([])
  const [question, setQuestion] = useState('')
  const [listening, setListening] = useState(false)
  const [facing, setFacing] = useState('environment')

  const isScreen = source === 'screen'

  /* ===== تشغيل البث ===== */
  const startStream = useCallback(
    async (facingMode = 'environment') => {
      try {
        const stream = isScreen
          ? await navigator.mediaDevices.getDisplayMedia({
              video: { frameRate: { ideal: 10 } },
              audio: false,
            })
          : await navigator.mediaDevices.getUserMedia({
              video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
              audio: false,
            })

        streamRef.current?.getTracks().forEach((t) => t.stop())
        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }

        // لو المستخدم وقّف المشاركة من شريط المتصفح
        stream.getVideoTracks()[0]?.addEventListener('ended', () => finish())
        setReady(true)
        setError(null)
      } catch (err) {
        console.error(err)
        setError(
          isScreen
            ? 'ما قدرنا نبدأ مشاركة الشاشة. تأكد إنك سمحت بالمشاركة.'
            : 'ما قدرنا نوصل للكاميرا. تأكد من إعطاء صلاحية الوصول.'
        )
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isScreen]
  )

  useEffect(() => {
    startStream(facing)
    return () => {
      clearInterval(tickRef.current)
      abortRef.current?.abort()
      recognitionRef.current?.stop?.()
      window.speechSynthesis?.cancel()
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ===== عدّاد المدة ===== */
  useEffect(() => {
    const t = setInterval(() => !paused && setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [paused])

  /* ===== التقاط frame وتحويلها base64 ===== */
  const grabFrame = () => {
    const v = videoRef.current
    const c = canvasRef.current
    if (!v || !c || !v.videoWidth) return null

    let w = v.videoWidth
    let h = v.videoHeight
    if (w > FRAME_MAX_DIM || h > FRAME_MAX_DIM) {
      const k = FRAME_MAX_DIM / Math.max(w, h)
      w = Math.round(w * k)
      h = Math.round(h * k)
    }
    c.width = w
    c.height = h
    c.getContext('2d').drawImage(v, 0, 0, w, h)
    return c.toDataURL('image/jpeg', 0.72).split(',')[1]
  }

  /* ===== نطق التعليق ===== */
  const speak = (text) => {
    if (!voiceOn || !text || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ar-SA'
    u.rate = 1.05
    window.speechSynthesis.speak(u)
  }

  /* ===== تحليل لقطة ===== */
  const analyze = useCallback(
    async (userQuestion = null) => {
      if (busyRef.current || !ready) return
      const frame = grabFrame()
      if (!frame) return

      busyRef.current = true
      setAnalyzing(true)
      lastFrameRef.current = frame
      abortRef.current = new AbortController()

      try {
        const res = await onFrame(frame, {
          source,
          question: userQuestion,
          history: notesRef.current.slice(-4).map((n) => n.text),
          signal: abortRef.current.signal,
        })

        if (res?.reply) {
          const note = {
            id: Date.now(),
            text: res.reply,
            alert: res.alert,
            at: seconds,
            question: userQuestion,
          }
          notesRef.current = [...notesRef.current, note].slice(-MAX_NOTES)
          setNotes(notesRef.current)
          setCaption({ text: res.reply, alert: res.alert })
          speak(res.reply)
        }
      } catch {
        setCaption({ text: 'تعذّر تحليل اللقطة — عم نكمّل.', alert: false })
      } finally {
        busyRef.current = false
        setAnalyzing(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, source, seconds, voiceOn]
  )

  /* ===== التحليل الدوري ===== */
  useEffect(() => {
    clearInterval(tickRef.current)
    if (!ready || paused) return

    analyze() // أول تحليل فوراً
    tickRef.current = setInterval(() => analyze(), interval * 1000)
    return () => clearInterval(tickRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, paused, interval])

  /* ===== سؤال صوتي ===== */
  const toggleListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setError('متصفحك ما بيدعم الإدخال الصوتي — اكتب سؤالك.')
      return
    }
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    const rec = new SR()
    rec.lang = 'ar-SA'
    rec.interimResults = false
    rec.onresult = (e) => {
      const said = e.results[0][0].transcript
      setQuestion(said)
      analyze(said)
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recognitionRef.current = rec
    rec.start()
    setListening(true)
  }

  const askText = (e) => {
    e.preventDefault()
    if (!question.trim()) return
    analyze(question.trim())
    setQuestion('')
  }

  const switchCamera = () => {
    const next = facing === 'environment' ? 'user' : 'environment'
    setFacing(next)
    startStream(next)
  }

  /* ===== إنهاء الجلسة ===== */
  const finish = () => {
    clearInterval(tickRef.current)
    abortRef.current?.abort()
    window.speechSynthesis?.cancel()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    onEnd?.({
      source,
      durationSeconds: seconds,
      notes: notesRef.current,
      lastFrame: lastFrameRef.current,
    })
    onClose?.()
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className={`live ${isScreen ? 'live--screen' : ''}`} dir="rtl">
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* البث */}
      <video ref={videoRef} className="live__video" playsInline muted />
      <div className="live__scrim" aria-hidden="true" />

      {/* ===== الشريط العلوي ===== */}
      <header className="live__top">
        <div className="live__badge">
          <span className={`live__rec ${paused ? 'is-paused' : ''}`} />
          {paused ? 'موقوف مؤقتاً' : isScreen ? 'مشاركة الشاشة' : 'بث مباشر'}
          <span className="live__time">
            {mm}:{ss}
          </span>
        </div>

        <div className="live__top-actions">
          <button
            type="button"
            className={`live__ic ${voiceOn ? 'is-on' : ''}`}
            onClick={() => {
              setVoiceOn((v) => !v)
              window.speechSynthesis?.cancel()
            }}
            title={voiceOn ? 'إيقاف الصوت' : 'تشغيل الصوت'}
          >
            {voiceOn ? <Volume2Icon size={18} /> : <VolumeXIcon size={18} />}
          </button>

          {!isScreen && (
            <button type="button" className="live__ic" onClick={switchCamera} title="تبديل الكاميرا">
              <RetakeIcon size={18} />
            </button>
          )}

          <button type="button" className="live__ic live__ic--close" onClick={finish} title="إنهاء الجلسة">
            <CloseIcon size={18} />
          </button>
        </div>
      </header>

      {error && <p className="live__error">{error}</p>}

      {/* ===== التعليق الحي ===== */}
      {caption && (
        <div className={`live__caption ${caption.alert ? 'is-alert' : ''}`} key={caption.text}>
          <span className="live__caption-ic">
            <SparkleIcon size={14} />
          </span>
          <p>{caption.text}</p>
        </div>
      )}

      {analyzing && (
        <div className="live__analyzing">
          <span />
          <span />
          <span />
        </div>
      )}

      {/* ===== سجل الملاحظات ===== */}
      {notes.length > 0 && (
        <aside className="live__notes">
          <span className="live__notes-h">الملاحظات ({notes.length})</span>
          <ul>
            {notes
              .slice()
              .reverse()
              .slice(0, 6)
              .map((n) => (
                <li key={n.id} className={n.alert ? 'is-alert' : ''}>
                  <b>{String(Math.floor(n.at / 60)).padStart(2, '0')}:{String(n.at % 60).padStart(2, '0')}</b>
                  {n.text}
                </li>
              ))}
          </ul>
        </aside>
      )}

      {/* ===== الشريط السفلي ===== */}
      <footer className="live__bottom">
        <form className="live__ask" onSubmit={askText}>
          <button
            type="button"
            className={`live__mic ${listening ? 'is-live' : ''}`}
            onClick={toggleListening}
            title="اسأل صوتياً"
          >
            <MicIcon size={18} />
          </button>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={isScreen ? 'اسأل عن شي على الشاشة...' : 'اسأل عن شي قدام الكاميرا...'}
          />
          <button type="submit" className="live__send" disabled={!question.trim()}>
            اسأل
          </button>
        </form>

        <div className="live__controls">
          <select
            className="live__rate"
            value={interval}
            onChange={(e) => setIntervalSec(Number(e.target.value))}
            title="سرعة التحليل"
          >
            {INTERVALS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>

          <button type="button" className="live__btn" onClick={() => setPaused((p) => !p)}>
            {paused ? '▶ متابعة' : '⏸ إيقاف مؤقت'}
          </button>

          <button type="button" className="live__btn live__btn--end" onClick={finish}>
            <StopIcon size={15} /> إنهاء
          </button>
        </div>
      </footer>
    </div>
  )
}

export default LiveMode
