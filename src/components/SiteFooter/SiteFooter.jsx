import Logo from '../Logo/Logo'
import { Link } from 'react-router-dom'
import './SiteFooter.css'

const COLUMNS = [
  {
    heading: 'تواصل',
    items: [
      { label: 'البريد الإلكتروني', sub: 'info@industmap.com', href: 'mailto:info@industmap.com' },
      { label: 'الهاتف', sub: '+20 100 000 0000', href: 'tel:+201000000000' },
      { label: 'واتساب', sub: '+20 100 000 0000', href: 'https://wa.me/201000000000' },
    ],
  },
  {
    heading: 'حلول الأعمال',
    items: [
      { label: 'برامج الموردين', to: '/pricing' },
      { label: 'طلبات بالجملة', to: '/search?q=طلبات%20بالجملة' },
      { label: 'الشراكات', href: 'mailto:info@industmap.com?subject=طلب%20شراكة' },
      { label: 'الاستيراد والتصدير', to: '/search?q=استيراد%20وتصدير' },
    ],
  },
  {
    heading: 'الدعم',
    items: [
      { label: 'مركز المساعدة', to: '/chat' },
      { label: 'سياسة الخصوصية', href: 'mailto:info@industmap.com?subject=سياسة%20الخصوصية' },
      { label: 'الشروط والأحكام', href: 'mailto:info@industmap.com?subject=الشروط%20والأحكام' },
      { label: 'اتصل بنا', href: 'mailto:info@industmap.com?subject=تواصل%20من%20الموقع' },
    ],
  },
  {
    heading: 'استكشف',
    items: [
      { label: 'المنتجات', to: '/search?q=صناعي' },
      { label: 'الموردون', to: '/search?q=مورد' },
      { label: 'الفئات', to: '/home' },
      { label: 'العروض', to: '/search?q=عروض' },
    ],
  },
]

const SiteFooter = () => (
  <footer className="site-footer" dir="rtl">
    <div className="site-footer__inner">
      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Logo size={32} variant="dark" />
          <p className="site-footer__tagline">
            منصة التجارة الصناعية الرائدة في المنطقة العربية. نربط الموردين بالمشترين بكل
            سهولة وأمان.
          </p>
          <div className="site-footer__social">
            {[
              ['LinkedIn', 'https://www.linkedin.com/'],
              ['Twitter', 'https://x.com/'],
              ['Facebook', 'https://www.facebook.com/'],
              ['Instagram', 'https://www.instagram.com/'],
            ].map(([s, href]) => (
              <a key={s} href={href} target="_blank" rel="noreferrer" className="site-footer__social-link" aria-label={s}>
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
                  {item.to ? (
                    <Link to={item.to} className="site-footer__col-link">
                      {item.label}
                      {item.sub && <span className="site-footer__col-sub">{item.sub}</span>}
                    </Link>
                  ) : (
                    <a href={item.href} className="site-footer__col-link" target={item.href?.startsWith('http') ? '_blank' : undefined} rel={item.href?.startsWith('http') ? 'noreferrer' : undefined}>
                      {item.label}
                      {item.sub && <span className="site-footer__col-sub">{item.sub}</span>}
                    </a>
                  )}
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
