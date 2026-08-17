import { useMemo, useState } from 'react'
import './AdminUsers.css'

const SearchIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)

// ⚠️ بيانات وهمية مؤقتة (Demo) — لحد ما يجهز endpoint حقيقي بالباك اند
// GET /api/admin/users و PATCH /api/admin/users/:id/plan (حسب قسم "لوحة الأدمن"
// بمستند متطلبات الباك اند — جدول industchat_subscriptions).
// التغيير هلق بيصير بس بالـ state المحلي (مش بيتخزن)، فقط لعرض شكل الواجهة.
const INITIAL_USERS = [
  { id: 1, name: 'أحمد الشامي', email: 'ahmad.chami@example.com', factory: 'مصنع الأمل للأثاث', plan: 'plus', status: 'active', joined: '2026-02-11' },
  { id: 2, name: 'ليلى حداد', email: 'layla.haddad@example.com', factory: 'مصنع النور للألمنيوم', plan: 'free', status: 'active', joined: '2026-03-02' },
  { id: 3, name: 'عمر فياض', email: 'omar.fayad@example.com', factory: 'مصنع الفياض للنسيج', plan: 'pro', status: 'active', joined: '2026-01-20' },
  { id: 4, name: 'سارة قاسم', email: 'sara.kassem@example.com', factory: 'مصنع الوادي للبلاستيك', plan: 'max', status: 'active', joined: '2025-11-05' },
  { id: 5, name: 'خالد نجم', email: 'khaled.najm@example.com', factory: 'مصنع نجم للمعادن', plan: 'free', status: 'suspended', joined: '2026-04-18' },
  { id: 6, name: 'ريم صالح', email: 'reem.saleh@example.com', factory: 'مصنع الصالح للورق', plan: 'plus', status: 'active', joined: '2026-05-01' },
]

const PLAN_OPTIONS = [
  { id: 'free', label: 'Free' },
  { id: 'plus', label: 'Plus' },
  { id: 'pro', label: 'Pro' },
  { id: 'max', label: 'Max' },
]

const AdminUsers = () => {
  const [users, setUsers] = useState(INITIAL_USERS)
  const [query, setQuery] = useState('')
  const [planFilter, setPlanFilter] = useState('all')

  const changePlan = (id, newPlan) => {
    // ⚠️ Demo — لما يجهز الباك اند: axios.patch(`/api/admin/users/${id}/plan`, { plan: newPlan })
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, plan: newPlan } : u)))
  }

  const toggleStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u))
    )
  }

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesQuery =
        !query.trim() ||
        u.name.includes(query) ||
        u.email.toLowerCase().includes(query.toLowerCase()) ||
        u.factory.includes(query)
      const matchesPlan = planFilter === 'all' || u.plan === planFilter
      return matchesQuery && matchesPlan
    })
  }, [users, query, planFilter])

  const counts = useMemo(() => {
    const base = { free: 0, plus: 0, pro: 0, max: 0 }
    users.forEach((u) => { base[u.plan] = (base[u.plan] ?? 0) + 1 })
    return base
  }, [users])

  return (
    <div className="admin-users" dir="rtl">
      <aside className="admin-users__sidebar">
        <div className="admin-users__logo">IndustChat — لوحة الأدمن</div>
        <nav className="admin-users__nav">
          <span className="admin-users__nav-item is-active">المستخدمون والاشتراكات</span>
          <span className="admin-users__nav-item">التحليلات</span>
          <span className="admin-users__nav-item">قاعدة المعرفة</span>
        </nav>
      </aside>

      <main className="admin-users__main">
        <div className="admin-users__header">
          <div>
            <h1>المستخدمون والاشتراكات</h1>
            <p>إدارة خطط IndustChat لكل مستخدم — ترقية أو تخفيض أو إيقاف الحساب.</p>
          </div>
        </div>

        <div className="admin-users__stats">
          {PLAN_OPTIONS.map((p) => (
            <div key={p.id} className="admin-users__stat-card">
              <span className="admin-users__stat-label">{p.label}</span>
              <span className="admin-users__stat-value">{counts[p.id] ?? 0}</span>
            </div>
          ))}
        </div>

        <div className="admin-users__toolbar">
          <div className="admin-users__search">
            <SearchIcon size={16} />
            <input
              type="text"
              placeholder="ابحث بالاسم أو البريد أو المصنع..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="admin-users__filter">
            <button
              type="button"
              className={planFilter === 'all' ? 'is-active' : ''}
              onClick={() => setPlanFilter('all')}
            >
              الكل
            </button>
            {PLAN_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={planFilter === p.id ? 'is-active' : ''}
                onClick={() => setPlanFilter(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="admin-users__table-wrap">
          <table className="admin-users__table">
            <thead>
              <tr>
                <th>المستخدم</th>
                <th>المصنع</th>
                <th>تاريخ الانضمام</th>
                <th>الخطة</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="admin-users__user-cell">
                      <span className="admin-users__avatar">{u.name.charAt(0)}</span>
                      <div>
                        <div className="admin-users__user-name">{u.name}</div>
                        <div className="admin-users__user-email">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{u.factory}</td>
                  <td>{u.joined}</td>
                  <td>
                    <select
                      className={`admin-users__plan-select admin-users__plan-select--${u.plan}`}
                      value={u.plan}
                      onChange={(e) => changePlan(u.id, e.target.value)}
                    >
                      {PLAN_OPTIONS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`admin-users__status-btn admin-users__status-btn--${u.status}`}
                      onClick={() => toggleStatus(u.id)}
                    >
                      {u.status === 'active' ? 'فعّال' : 'موقوف'}
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-users__empty">
                    ما في نتائج مطابقة.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}

export default AdminUsers
