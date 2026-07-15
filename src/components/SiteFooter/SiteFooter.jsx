import Logo from '../Logo/Logo'
import './SiteFooter.css'

const COLUMNS = [
  {
    heading: 'تواصل',
    items: [
      { label: 'البريد الإلكتروني', sub: 'info@industmap.com' },
      { label: 'الهاتف', sub: '+20 100 000 0000' },
      { label: 'واتساب', sub: '+20 100 000 0000' },
    ],
  },
  {
    heading: 'حلول الأعمال',
    items: [
      { label: 'برامج الموردين' },
      { label: 'طلبات بالجملة' },
      { label: 'الشراكات' },
      { label: 'الاستيراد والتصدير' },
    ],
  },
  {
    heading: 'الدعم',
    items: [
      { label: 'مركز المساعدة' },
      { label: 'سياسة الخصوصية' },
      { label: 'الشروط والأحكام' },
      { label: 'اتصل بنا' },
    ],
  },
  {
    heading: 'استكشف',
    items: [
      { label: 'المنتجات' },
      { label: 'الموردون' },
      { label: 'الفئات' },
      { label: 'العروض' },
    ],
  },
]

const SiteFooter = () => (
  <footer className="site-footer" dir="rtl">
    <div className="site-footer__inner">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Logo size={52} />
          <p className="site-footer__tagline">
            منصة التجارة الصناعية الرائدة في المنطقة العربية. نربط الموردين بالمشترين بكل
            سهولة وأمان.
          </p>
          <div className="site-footer__social">
            {['LinkedIn', 'Twitter', 'Facebook', 'Instagram'].map((s) => (
              <a key={s} href="#" className="site-footer__social-link" aria-label={s}>
                <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
                  <circle cx="10" cy="10" r="9" />
                </svg>
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.heading} className="site-footer__col">
            <h4 className="site-footer__col-heading">{col.heading}</h4>
            <ul className="site-footer__col-list">
              {col.items.map((item) => (
                <li key={item.label}>
                  <a href="#" className="site-footer__col-link">
                    {item.label}
                    {item.sub && <span className="site-footer__col-sub">{item.sub}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="site-footer__bottom">
        <span className="site-footer__copy">
          © {new Date().getFullYear()} INDUSTMAP. جميع الحقوق محفوظة.
        </span>
      </div>
    </div>
  </footer>
)

export default SiteFooter
