import { useEffect, useRef } from 'react'
import './SubBackground3D.css'

/**
 * خلفية ثلاثية الأبعاد متحركة لصفحة الاشتراك.
 *
 * ليش canvas مو مكتبة 3D؟ ما في three.js مثبّت بالمشروع، وإضافة مكتبة كاملة
 * لخلفية واحدة بتزيد حجم الباندل كتير. فمنعمل إسقاط منظوري (perspective
 * projection) يدوي على canvas 2D: كل نقطة إلها إحداثيات x/y/z حقيقية،
 * ومنحسب موقعها عالشاشة حسب البعد — فبتطلع حركة عمق حقيقية مو مجرد 2D.
 *
 * الطبقات:
 *  1. صورة full-subPage.png (بالـ CSS) مع حركة parallax خفيفة
 *  2. شبكة نقاط ثلاثية الأبعاد بتدور وبتتقدم باتجاه المشاهد + خطوط ذهبية بتوصلها
 *  3. موجات خطوط بتتحرك بالأسفل (متل الموجات بالصورة الأصلية)
 */

const NODE_COUNT = 90
const CONNECT_DIST = 150 // أقصى مسافة (بعد الإسقاط) لرسم خط بين نقطتين
const FOCAL = 620 // البعد البؤري — كل ما زاد قل تشوه المنظور

const SubBackground3D = ({
  variant = 'dark',
  withImage = true,
  withEdgeEffects = false,
  nodeCount = NODE_COUNT,
  lowPower = false,
}) => {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const light = variant === 'light'
    // ألوان الجزيئات بتتغير حسب النمط — بالفاتح لازم تكون أغمق حتى تبين
    const C = light
      ? {
          line: '176, 138, 52',
          goldCore: '198, 150, 44',
          goldGlow: '224, 178, 74',
          blueCore: '58, 122, 158',
          blueGlow: '92, 156, 190',
          waveGold: '198, 150, 44',
          waveBlue: '90, 140, 175',
          lineAlpha: 0.55,
        }
      : {
          line: '226, 182, 96',
          goldCore: '255, 226, 160',
          goldGlow: '255, 214, 130',
          blueCore: '190, 236, 250',
          blueGlow: '140, 220, 245',
          waveGold: '232, 189, 90',
          waveBlue: '120, 200, 225',
          lineAlpha: 0.5,
        }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = canvas.getContext('2d')

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 2)
    let raf = 0
    let t = 0
    let lastDrawAt = 0

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    // توليد النقاط بفضاء ثلاثي الأبعاد
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: (Math.random() - 0.5) * 1700,
      y: (Math.random() - 0.5) * 1000,
      z: Math.random() * 1400 + 120,
      // كل نقطة إلها سرعة اقتراب خاصة فيها -> إحساس عمق أقوى
      vz: 0.28 + Math.random() * 0.55,
      pulse: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.42, // نسبة من النقاط ذهبية، الباقي سماوي
    }))

    // موجات الأسفل
    const waves = [
      { amp: 26, len: 0.0042, speed: 0.0006, y: 0.82, alpha: 0.16, gold: true },
      { amp: 34, len: 0.0031, speed: -0.00045, y: 0.88, alpha: 0.12, gold: false },
      { amp: 20, len: 0.0055, speed: 0.0008, y: 0.93, alpha: 0.1, gold: true },
    ]

    const project = (n, px, py) => {
      const scale = FOCAL / (FOCAL + n.z)
      return {
        sx: width / 2 + (n.x + px * n.z * 0.09) * scale,
        sy: height / 2 + (n.y + py * n.z * 0.09) * scale,
        scale,
      }
    }

    const draw = (now = performance.now()) => {
      // صفحة الاشتراكات تستخدم نسخة أخف: 30fps كافية للحركة الناعمة وتخفف
      // استهلاك المعالج/البطارية بشكل واضح عن إعادة الرسم بكل frame.
      if (lowPower && now - lastDrawAt < 32) {
        raf = requestAnimationFrame(draw)
        return
      }
      lastDrawAt = now
      t += 1
      ctx.clearRect(0, 0, width, height)

      // تنعيم حركة الماوس
      pointer.current.x += (pointer.current.tx - pointer.current.x) * 0.045
      pointer.current.y += (pointer.current.ty - pointer.current.y) * 0.045
      const px = pointer.current.x
      const py = pointer.current.y

      // --- الموجات ---
      waves.forEach((w) => {
        ctx.beginPath()
        const baseY = height * w.y + py * 26
        for (let x = 0; x <= width; x += 8) {
          const y = baseY + Math.sin(x * w.len + t * w.speed * 1000) * w.amp
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = w.gold
          ? `rgba(${C.waveGold}, ${w.alpha})`
          : `rgba(${C.waveBlue}, ${w.alpha})`
        ctx.lineWidth = 1.2
        ctx.stroke()
      })

      // --- النقاط + الخطوط ---
      const projected = []

      nodes.forEach((n) => {
        n.z -= n.vz
        // لما النقطة تعدّي المشاهد، بترجع للعمق البعيد بمكان جديد
        if (n.z < 60) {
          n.z = 1500
          n.x = (Math.random() - 0.5) * 1700
          n.y = (Math.random() - 0.5) * 1000
        }
        const p = project(n, px, py)
        // تلاشي عند الأطراف البعيدة والقريبة كتير
        const depthAlpha = Math.min(1, (1500 - n.z) / 900) * Math.min(1, n.z / 220)
        projected.push({ ...p, n, depthAlpha })
      })

      // الخطوط بين النقاط القريبة من بعض
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i]
        if (a.depthAlpha <= 0.02) continue
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j]
          if (b.depthAlpha <= 0.02) continue
          const dx = a.sx - b.sx
          const dy = a.sy - b.sy
          const dist = Math.hypot(dx, dy)
          if (dist > CONNECT_DIST) continue
          const alpha = (1 - dist / CONNECT_DIST) * C.lineAlpha * Math.min(a.depthAlpha, b.depthAlpha)
          ctx.beginPath()
          ctx.moveTo(a.sx, a.sy)
          ctx.lineTo(b.sx, b.sy)
          ctx.strokeStyle = `rgba(${C.line}, ${alpha})`
          ctx.lineWidth = 0.7
          ctx.stroke()
        }
      }

      // النقاط نفسها (مع توهج)
      projected.forEach(({ sx, sy, scale, n, depthAlpha }) => {
        if (depthAlpha <= 0.02) return
        const pulse = 0.72 + Math.sin(t * 0.03 + n.pulse) * 0.28
        const r = Math.max(0.6, scale * 2.5 * pulse)
        const a = depthAlpha * pulse

        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 5)
        if (n.gold) {
          glow.addColorStop(0, `rgba(${C.goldGlow}, ${a * 0.95})`)
          glow.addColorStop(1, `rgba(${C.goldGlow}, 0)`)
        } else {
          glow.addColorStop(0, `rgba(${C.blueGlow}, ${a * 0.8})`)
          glow.addColorStop(1, `rgba(${C.blueGlow}, 0)`)
        }
        ctx.beginPath()
        ctx.fillStyle = glow
        ctx.arc(sx, sy, r * 5, 0, Math.PI * 2)
        ctx.fill()

        ctx.beginPath()
        ctx.fillStyle = n.gold
          ? `rgba(${C.goldCore}, ${a})`
          : `rgba(${C.blueCore}, ${a * 0.9})`
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        ctx.fill()
      })

      raf = requestAnimationFrame(draw)
    }

    const onPointerMove = (e) => {
      pointer.current.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.current.ty = (e.clientY / window.innerHeight - 0.5) * 2
      // parallax على الصورة نفسها (طبقة منفصلة) -> عمق بين الصورة والنقاط
      if (wrapRef.current) {
        wrapRef.current.style.setProperty('--mx', `${pointer.current.tx * -14}px`)
        wrapRef.current.style.setProperty('--my', `${pointer.current.ty * -10}px`)
      }
    }

    resize()
    window.addEventListener('resize', resize)

    if (reduced) {
      // بدون حركة: منرسم لقطة ثابتة وحدة بس
      draw()
      cancelAnimationFrame(raf)
    } else {
      window.addEventListener('pointermove', onPointerMove)
      raf = requestAnimationFrame(draw)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [variant, nodeCount, lowPower])

  return (
    <div className={`sub-bg3d sub-bg3d--${variant}`} ref={wrapRef} aria-hidden="true">
      {withImage && <div className="sub-bg3d__image" />}
      <canvas className="sub-bg3d__canvas" ref={canvasRef} />
      {withEdgeEffects && (
        <div className="sub-bg3d__edges">
          <span className="sub-bg3d__edge sub-bg3d__edge--start" />
          <span className="sub-bg3d__edge sub-bg3d__edge--end" />
        </div>
      )}
      {withImage && <div className="sub-bg3d__veil" />}
    </div>
  )
}

export default SubBackground3D
