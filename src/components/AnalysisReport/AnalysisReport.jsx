import {
  DownloadIcon,
  ShareIcon,
  ExternalLinkIcon,
  BookmarkIcon,
  RefreshIcon,
  CopyIcon,
  ThumbsUpIcon,
  ThumbsDownIcon,
} from '../Icons/Icons'
import './AnalysisReport.css'

// رسم بياني خطي بسيط (بدون مكتبة خارجية — مشروعنا ما فيه Chart.js/Recharts أصلاً)
// بيرسم مؤشر أو مؤشرين عبر الوقت جوا بطاقة تقرير التحليل بس.
const MiniLineChart = ({ labels, series }) => {
  const width = 560
  const height = 170
  const padX = 12
  const padY = 14
  const colors = ['#174b59', '#c99a2e']

  const allValues = series.flatMap((s) => s.data)
  const min = Math.min(...allValues)
  const max = Math.max(...allValues)
  const range = max - min || 1
  const xStep = (width - padX * 2) / Math.max(labels.length - 1, 1)

  const pointFor = (value, index) => {
    const x = padX + index * xStep
    const y = height - padY - ((value - min) / range) * (height - padY * 2)
    return [x, y]
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="analysis-report__chart-svg" preserveAspectRatio="none">
      {series.map((s, si) => (
        <polyline
          key={s.name}
          points={s.data.map((v, i) => pointFor(v, i).join(',')).join(' ')}
          fill="none"
          stroke={colors[si % colors.length]}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {series.map((s, si) =>
        s.data.map((v, i) => {
          const [x, y] = pointFor(v, i)
          return <circle key={`${s.name}-${i}`} cx={x} cy={y} r="3.2" fill={colors[si % colors.length]} />
        })
      )}
    </svg>
  )
}

// يعرض حالتين: "عم يجهّز التحليل" (progress) أو التقرير النهائي الكامل (report) —
// شكل الـ data هون مطابق تماماً لعقد الـ JSON المتفق عليه مع الباك اند (مستند المتطلبات، قسم 3.3).
const AnalysisReport = ({ data }) => {
  if (!data) return null

  if (data.type === 'analysis_progress') {
    return (
      <div className="analysis-report analysis-report--progress" dir="rtl">
        <div className="analysis-report__progress-header">
          <span>بجهّزلك التحليل</span>
          <span className="analysis-report__progress-dots" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </div>

        <ul className="analysis-report__steps">
          {data.steps.map((step, i) => (
            <li key={i} className={`analysis-report__step analysis-report__step--${step.status}`}>
              <span className="analysis-report__step-dot" />
              <span>{step.label}</span>
            </li>
          ))}
        </ul>

        <div className="analysis-report__progress-bar-wrap">
          <div className="analysis-report__progress-bar">
            <div
              className="analysis-report__progress-bar-fill"
              style={{ width: `${data.progress_percent}%` }}
            />
          </div>
          <div className="analysis-report__progress-labels">
            <span>100%</span>
            <span>جاري المعالجة {data.progress_percent}%</span>
            <span>0%</span>
          </div>
        </div>
      </div>
    )
  }

  if (data.type === 'analysis_report') {
    return (
      <div className="analysis-report" dir="rtl">
        <p className="analysis-report__summary">{data.summary}</p>

        <div className="analysis-report__kpis">
          {data.kpis.map((kpi) => (
            <div key={kpi.label} className="analysis-report__kpi">
              <span className="analysis-report__kpi-label">{kpi.label}</span>
              <span className="analysis-report__kpi-value">{kpi.value}</span>
              <span className={`analysis-report__kpi-change analysis-report__kpi-change--${kpi.trend}`}>
                {kpi.change}
              </span>
            </div>
          ))}
        </div>

        {data.chart && (
          <div className="analysis-report__chart">
            <div className="analysis-report__chart-header">
              <span>{data.chart.title}</span>
              <div className="analysis-report__chart-legend">
                {data.chart.series.map((s, i) => (
                  <span key={s.name} className="analysis-report__legend-item">
                    <span className={`analysis-report__legend-dot analysis-report__legend-dot--${i}`} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
            <MiniLineChart labels={data.chart.labels} series={data.chart.series} />
          </div>
        )}

        {data.table && (
          <div className="analysis-report__table-wrap">
            <table className="analysis-report__table">
              <thead>
                <tr>
                  {data.table.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.table.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => {
                      const isLast = ci === row.length - 1
                      const cls = isLast && cell.startsWith('+') ? 'is-positive' : isLast && cell.startsWith('-') ? 'is-negative' : ''
                      return (
                        <td key={ci} className={cls}>
                          {cell}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.recommendations?.length > 0 && (
          <div className="analysis-report__recommendations">
            <span className="analysis-report__recommendations-title">توصيات</span>
            <ul>
              {data.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="analysis-report__actions">
          <div className="analysis-report__actions-primary">
            {data.actions?.download_pdf && (
              <button type="button" className="analysis-report__action-btn">
                <DownloadIcon size={14} />
                <span>تحميل PDF</span>
              </button>
            )}
            {data.actions?.share_report && (
              <button type="button" className="analysis-report__action-btn">
                <ShareIcon size={14} />
                <span>مشاركة التقرير</span>
              </button>
            )}
            {data.actions?.open_dashboard_url && (
              <a href={data.actions.open_dashboard_url} className="analysis-report__action-btn">
                <ExternalLinkIcon size={14} />
                <span>فتح Dashboard</span>
              </a>
            )}
            {data.actions?.save_as_insight && (
              <button type="button" className="analysis-report__action-btn">
                <BookmarkIcon size={14} />
                <span>حفظ كـ Insight</span>
              </button>
            )}
          </div>
          <div className="analysis-report__actions-secondary">
            <button type="button" aria-label="نسخ" title="نسخ">
              <CopyIcon size={14} />
            </button>
            <button type="button" aria-label="إعادة توليد" title="إعادة توليد">
              <RefreshIcon size={14} />
            </button>
            <button type="button" aria-label="إعجاب" title="إعجاب">
              <ThumbsUpIcon size={14} />
            </button>
            <button type="button" aria-label="عدم إعجاب" title="عدم إعجاب">
              <ThumbsDownIcon size={14} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default AnalysisReport
