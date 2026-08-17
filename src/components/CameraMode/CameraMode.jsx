import { useEffect, useRef, useState } from 'react'
import { CloseIcon, CameraIcon, VideoIcon, CheckIcon, RetakeIcon, StopIcon } from '../Icons/Icons'
import './CameraMode.css'

// وضع الكاميرا: بيصور صورة أو فيديو قصير، بيعرض معاينة، وبس تدوس ✓ بتنبعت
// اللقطة للخبير الصناعي ليحللها (عبر مسار تحليل الصور الموجود بالـ n8n).
// الفيديو ما بينبعت كملف فيديو — بينسحب منه 4 لقطات وبتتجمع بصورة وحدة (شبكة 2×2)
// لأن موديل الـ vision بيقرا صور مش فيديو، وهيك بيحلل المشهد بدون أي تغيير باك اند.

const MAX_VIDEO_SECONDS = 10
const CAPTURE_MAX_DIMENSION = 1568 // نفس حد دقة الصور المرفوعة بالشات

// يلقط frame من عنصر فيديو على canvas وبيرجع dataURL جودة JPEG
const drawVideoFrame = (videoEl, canvas, maxDim = CAPTURE_MAX_DIMENSION) => {
  let w = videoEl.videoWidth
  let h = videoEl.videoHeight
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h)
    w = Math.round(w * scale)
    h = Math.round(h * scale)
  }
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(videoEl, 0, 0, w, h)
  return { width: w, height: h }
}

// بيبني صورة مجمّعة (2×2) من 4 لقطات dataURL — بترجع base64 (بدون بادئة data:)
const buildCollage = (frameDataUrls) =>
  new Promise((resolve, reject) => {
    const images = []
    let loaded = 0
    frameDataUrls.forEach((src, i) => {
      const img = new Image()
      img.onload = () => {
        images[i] = img
        loaded += 1
        if (loaded === frameDataUrls.length) {
          const cellW = Math.min(images[0].width, 780)
          const cellH = Math.round((cellW / images[0].width) * images[0].height)
          const canvas = document.createElement('canvas')
          canvas.width = cellW * 2
          canvas.height = cellH * 2
          const ctx = canvas.getContext('2d')
          ctx.fillStyle = '#000'
          ctx.fillRect(0, 0, canvas.width, canvas.height)
          images.forEach((image, idx) => {
            const x = (idx % 2) * cellW
            const y = Math.floor(idx / 2) * cellH
            ctx.drawImage(image, x, y, cellW, cellH)
          })
          resolve(canvas.toDataURL('image/jpeg', 0.82).split(',')[1])
        }
      }
      img.onerror = () => reject(new Error('تعذّر تجهيز لقطات الفيديو'))
      img.src = src
    })
  })

const CameraMode = ({ onSend, onClose }) => {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const recorderRef = useRef(null)
  const frameTimerRef = useRef(null)
  const recordedFramesRef = useRef([])

  const [cameraError, setCameraError] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  // المعاينة بعد الالتقاط: { type: 'photo'|'video', base64 } — null يعني لسا عم نصور
  const [capture, setCapture] = useState(null)
  const [preparing, setPreparing] = useState(false)

  // تشغيل الكاميرا عند الفتح (الكاميرا الخلفية بالجوال إذا متاحة)
  useEffect(() => {
    let cancelled = false
    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
      } catch (err) {
        console.error(err)
        setCameraError('ما قدرنا نوصل للكاميرا. تأكد من إعطاء صلاحية الوصول.')
      }
    }
    start()

    return () => {
      cancelled = true
      clearInterval(frameTimerRef.current)
      recorderRef.current = null
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  // التقاط صورة واحدة
  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return
    drawVideoFrame(videoRef.current, canvasRef.current)
    const base64 = canvasRef.current.toDataURL('image/jpeg', 0.85).split(',')[1]
    setCapture({ type: 'photo', base64 })
  }

  // تسجيل فيديو قصير: بدل ما نخزن ملف فيديو، منلقط frame كل ~ثانية (لغاية 4 لقطات
  // موزعة عالمدة) ومنجمعهن بصورة وحدة بعد الوقوف — هاد اللي بينبعت للتحليل.
  const startVideo = () => {
    if (!videoRef.current || isRecording) return
    recordedFramesRef.current = []
    setRecordSeconds(0)
    setIsRecording(true)

    const grabFrame = () => {
      if (!videoRef.current || !canvasRef.current) return
      drawVideoFrame(videoRef.current, canvasRef.current, 800)
      recordedFramesRef.current.push(canvasRef.current.toDataURL('image/jpeg', 0.8))
    }

    grabFrame() // أول لقطة فوراً
    let seconds = 0
    frameTimerRef.current = setInterval(() => {
      seconds += 1
      setRecordSeconds(seconds)
      grabFrame()
      if (seconds >= MAX_VIDEO_SECONDS) stopVideo()
    }, 1000)
  }

  const stopVideo = async () => {
    clearInterval(frameTimerRef.current)
    setIsRecording(false)

    const frames = recordedFramesRef.current
    if (!frames.length) return

    // منختار 4 لقطات موزعة بالتساوي على مدة التسجيل (أول، تلت، تلتين، آخر)
    const picks = [
      frames[0],
      frames[Math.floor((frames.length - 1) / 3)],
      frames[Math.floor(((frames.length - 1) * 2) / 3)],
      frames[frames.length - 1],
    ]

    setPreparing(true)
    try {
      const base64 = await buildCollage(picks)
      setCapture({ type: 'video', base64 })
    } catch (err) {
      console.error(err)
      setCameraError('تعذّر تجهيز لقطات الفيديو. جرب مرة تانية.')
    } finally {
      setPreparing(false)
    }
  }

  const retake = () => setCapture(null)

  // ✓ — بعت اللقطة للخبير وسكّر الكاميرا
  const confirmSend = () => {
    if (!capture) return
    const prompt =
      capture.type === 'video'
        ? 'هي 4 لقطات متسلسلة من فيديو صورته بالكاميرا (مرتبة من اليسار الأعلى لليمين الأسفل). حلّل شو عم يصير فيهن وقلي ملاحظاتك صناعياً.'
        : 'حلّل هي الصورة اللي صورتها بالكاميرا وقلي شو شايف فيها وأي ملاحظات مهمة صناعياً.'
    onSend(capture.base64, prompt, capture.type === 'video' ? 'camera-video-frames.jpg' : 'camera-photo.jpg')
    onClose()
  }

  return (
    <div className="camera-mode" dir="rtl">
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* معاينة الكاميرا الحية — بتضل شغالة بالخلفية حتى وقت المعاينة (مخفية) */}
      <video
        ref={videoRef}
        className="camera-mode__video"
        style={{ display: capture ? 'none' : 'block' }}
        playsInline
        muted
      />

      {/* معاينة اللقطة بعد الالتقاط */}
      {capture && (
        <img
          src={`data:image/jpeg;base64,${capture.base64}`}
          alt="معاينة اللقطة"
          className="camera-mode__preview"
        />
      )}

      {cameraError && <p className="camera-mode__error">{cameraError}</p>}

      {isRecording && (
        <div className="camera-mode__rec-badge">
          <span className="camera-mode__rec-dot" />
          {recordSeconds}s / {MAX_VIDEO_SECONDS}s
        </div>
      )}

      {preparing && <p className="camera-mode__preparing">عم نجهز اللقطات...</p>}

      {/* شريط الأزرار السفلي */}
      <div className="camera-mode__controls">
        {capture ? (
          <>
            <button type="button" className="camera-mode__ctrl" onClick={retake} aria-label="إعادة الالتقاط" title="إعادة الالتقاط">
              <RetakeIcon size={20} />
            </button>
            <button
              type="button"
              className="camera-mode__ctrl camera-mode__ctrl--confirm"
              onClick={confirmSend}
              aria-label="إرسال للتحليل"
              title="إرسال للتحليل"
            >
              <CheckIcon size={24} />
            </button>
            <button type="button" className="camera-mode__ctrl camera-mode__ctrl--close" onClick={onClose} aria-label="إغلاق">
              <CloseIcon size={20} />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={`camera-mode__ctrl ${isRecording ? 'camera-mode__ctrl--recording' : ''}`}
              onClick={isRecording ? stopVideo : startVideo}
              disabled={Boolean(cameraError) || preparing}
              aria-label={isRecording ? 'إيقاف التسجيل' : 'تسجيل فيديو'}
              title={isRecording ? 'إيقاف التسجيل' : 'تسجيل فيديو (لغاية 10 ثواني)'}
            >
              {isRecording ? <StopIcon size={20} /> : <VideoIcon size={20} />}
            </button>
            <button
              type="button"
              className="camera-mode__ctrl camera-mode__ctrl--shutter"
              onClick={takePhoto}
              disabled={Boolean(cameraError) || isRecording || preparing}
              aria-label="التقاط صورة"
              title="التقاط صورة"
            >
              <CameraIcon size={24} />
            </button>
            <button type="button" className="camera-mode__ctrl camera-mode__ctrl--close" onClick={onClose} aria-label="إغلاق">
              <CloseIcon size={20} />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default CameraMode
