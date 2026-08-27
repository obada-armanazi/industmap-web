'use client';

import { useEffect } from 'react';
import './site.css';

export default function Home() {
  useEffect(() => {
    const root=document.documentElement, body=document.body;
    const langBtn=document.getElementById('langBtn'), menuBtn=document.getElementById('menuBtn'), navLinks=document.getElementById('navLinks');
    let lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('engtech-lang')||'en';
    const setLang=(next:string)=>{lang=next;const ar=lang==='ar';root.lang=lang;root.dir=ar?'rtl':'ltr';body.classList.toggle('ar',ar);document.querySelectorAll<HTMLElement>('[data-en]').forEach(el=>{el.innerHTML=el.dataset[lang as 'en'|'ar']||''});if(langBtn)langBtn.textContent=ar?'English':'العربية';localStorage.setItem('engtech-lang',lang)};
    setLang(lang);
    const onLang=()=>setLang(lang==='en'?'ar':'en'), onMenu=()=>navLinks?.classList.toggle('open'), closeMenu=()=>navLinks?.classList.remove('open');
    langBtn?.addEventListener('click',onLang);menuBtn?.addEventListener('click',onMenu);const navAnchors=[...(navLinks?.querySelectorAll('a')||[])];navAnchors.forEach(a=>a.addEventListener('click',closeMenu));
    const services=[...document.querySelectorAll<HTMLElement>('.service')];
    const toggleService=(service:HTMLElement)=>{const willOpen=!service.classList.contains('open');services.forEach(item=>{item.classList.remove('open');item.setAttribute('aria-expanded','false')});if(willOpen){service.classList.add('open');service.setAttribute('aria-expanded','true')}};
    const cleanups:Array<()=>void>=[];services.forEach(service=>{const click=()=>toggleService(service);const key=(event:KeyboardEvent)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleService(service)}};service.addEventListener('click',click);service.addEventListener('keydown',key);cleanups.push(()=>{service.removeEventListener('click',click);service.removeEventListener('keydown',key)})});
    const countUp=(el:HTMLElement)=>{const end=Number(el.dataset.count||0),suffix=el.dataset.suffix||'',start=performance.now(),duration=1300;const frame=(now:number)=>{const p=Math.min((now-start)/duration,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suffix;if(p<1)requestAnimationFrame(frame)};requestAnimationFrame(frame)};
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const target=entry.target as HTMLElement;target.classList.add('on');if(target.classList.contains('stats'))target.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);observer.unobserve(target)}}),{threshold:.14});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    const red=document.querySelector<HTMLElement>('.red-block');const parallax=(event:PointerEvent)=>{if(innerWidth>800&&red){red.style.translate=((event.clientX/innerWidth-.5)*14)+'px '+((event.clientY/innerHeight-.5)*14)+'px'}};window.addEventListener('pointermove',parallax);
    return()=>{langBtn?.removeEventListener('click',onLang);menuBtn?.removeEventListener('click',onMenu);navAnchors.forEach(a=>a.removeEventListener('click',closeMenu));cleanups.forEach(fn=>fn());observer.disconnect();window.removeEventListener('pointermove',parallax)};
  },[]);
  return <><div className="noise"/><nav className="nav"><a className="brand" href="#top" aria-label="Engineering Technologies home"><span className="brand-mark"/><span className="brand-name">ENGINEERING<small>TECHNOLOGIES</small></span></a><div className="nav-links" id="navLinks"><a href="#about" data-en="About" data-ar="عن الشركة">About</a><a href="#solutions" data-en="Solutions" data-ar="الحلول">Solutions</a><a href="#partners" data-en="Partners" data-ar="الشركاء">Partners</a><a href="#projects" data-en="Projects" data-ar="المشاريع">Projects</a><a href="#contact" data-en="Contact" data-ar="تواصل معنا">Contact</a></div><div><button className="lang" id="langBtn">العربية</button><button className="menu" id="menuBtn" aria-label="Menu">☰</button></div></nav><main id="top">
        <header className="hero">
            <div className="hero-grid" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <div className="red-block" aria-hidden="true">
                <div className="elevator">
                    <div className="elevator-top">
                        <div className="floor-display"><b>▲</b><span>07</span></div>
                    </div>
                    <div className="doors"><span></span><span></span></div>
                    <div className="call-panel"><i>▲</i><i>▼</i></div>
                </div>
            </div>
            <div className="hero-content">
                <div className="eyebrow" data-en="Fujairah · UAE · Since 2007" data-ar="الفجيرة · الإمارات · منذ 2007">Fujairah · UAE · Since 2007</div>
                <h1><span data-en="We move" data-ar="نرتقي">We move </span><em data-en="possibility." data-ar="بالإمكانيات.">possibility.</em></h1>
                <div className="hero-bottom">
                    <p className="hero-copy" data-en="Engineering solutions that elevate spaces, simplify movement, and create lasting value." data-ar="حلول هندسية ترتقي بالمساحات، وتُبسّط الحركة، وتصنع قيمة تدوم.">Engineering solutions that elevate spaces, simplify movement, and create lasting value.</p>
                    <a href="#about" className="scroll" aria-label="Scroll down">↘</a>
                </div>
            </div>
        </header>

        <div className="marquee" aria-hidden="true">
            <div className="marquee-track"><span data-en="Elevators <b>✦</b> Mobility <b>✦</b> Engineering <b>✦</b> Service <b>✦</b>&amp;nbsp;" data-ar="المصاعد <b>✦</b> التنقّل <b>✦</b> الهندسة <b>✦</b> الخدمة <b>✦</b>&amp;nbsp;">Elevators <b>✦</b> Mobility <b>✦</b> Engineering <b>✦</b> Service <b>✦</b>&nbsp;</span><span data-en="Elevators <b>✦</b> Mobility <b>✦</b> Engineering <b>✦</b> Service <b>✦</b>&amp;nbsp;" data-ar="المصاعد <b>✦</b> التنقّل <b>✦</b> الهندسة <b>✦</b> الخدمة <b>✦</b>&amp;nbsp;">Elevators <b>✦</b> Mobility <b>✦</b> Engineering <b>✦</b> Service <b>✦</b>&nbsp;</span></div>
        </div>

        <section className="intro" id="about">
            <div className="container">
                <div className="intro-grid">
                    <div className="section-no" data-en="01 — Who we are" data-ar="01 — من نحن">01 — Who we are</div>
                    <div>
                        <h2 className="reveal" data-en="Engineering that goes the <span className='red'>extra mile.</span>" data-ar="هندسة تمضي <span className='red'>أبعد من المتوقع.</span>">Engineering that goes the <span className="red">extra mile.</span></h2>
                        <div className="intro-copy reveal">
                            <p data-en="Engineering Technologies has served the UAE since 2007, connecting global manufacturing expertise with responsive local engineering and technical support." data-ar="تخدم شركة التقنيات الهندسية دولة الإمارات منذ عام 2007، وتجمع بين خبرات التصنيع العالمية والهندسة المحلية السريعة والدعم الفني المتخصص.">Engineering Technologies has served the UAE since 2007, connecting global manufacturing expertise with responsive local engineering and technical support.</p>
                            <p data-en="Our mission is simple: exceed expectations through smart products, transparent communication, and value-engineered solutions tailored to every space." data-ar="مهمتنا واضحة: تجاوز التوقعات عبر منتجات ذكية، وتواصل شفاف، وحلول هندسية ذات قيمة مصممة لكل مساحة.">Our mission is simple: exceed expectations through smart products, transparent communication, and value-engineered solutions tailored to every space.</p>
                        </div>
                        <div className="stats reveal">
                            <div className="stat"><strong data-count="19">0</strong><span data-en="Years in the UAE" data-ar="عاماً في الإمارات">Years in the UAE</span></div>
                            <div className="stat"><strong data-count="55" data-suffix="+">0</strong><span data-en="Markets through partners" data-ar="سوقاً عبر شركائنا">Markets through partners</span></div>
                            <div className="stat"><strong data-count="360" data-suffix="°">0</strong><span data-en="Support mindset" data-ar="رؤية متكاملة للدعم">Support mindset</span></div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section className="services" id="solutions">
            <div className="container">
                <div className="head-row">
                    <div>
                        <div className="section-no" data-en="02 — What we do" data-ar="02 — ماذا نقدم">02 — What we do</div>
                        <h2 className="reveal" data-en="Built to<br />perform." data-ar="مصممة<br />للأداء.">Built to<br />perform.</h2>
                    </div>
                    <p data-en="From first concept to lifelong maintenance, one technical partner keeps every detail moving." data-ar="من الفكرة الأولى حتى الصيانة المستمرة، شريك تقني واحد يحافظ على حركة كل التفاصيل.">From first concept to lifelong maintenance, one technical partner keeps every detail moving.</p>
                </div>
                <div className="service-list">
                    <article className="service reveal" tabIndex="0" role="button" aria-expanded="false"><span className="num">01</span>
                        <h3 data-en="Passenger Elevators" data-ar="مصاعد الركاب">Passenger Elevators</h3>
                        <p data-en="Safe, refined vertical mobility for residential, commercial, and high-rise environments." data-ar="تنقل رأسي آمن وراقٍ للمباني السكنية والتجارية والأبراج.">Safe, refined vertical mobility for residential, commercial, and high-rise environments.</p><span className="arrow">↗</span>
                        <div className="service-details"><p data-en="We provide complete passenger-elevator solutions tailored to each building's traffic, height, capacity, and interior design. Every system combines smooth travel, quiet operation, energy efficiency, and safety technologies compliant with international standards." data-ar="نقدّم حلولاً متكاملة لمصاعد الركاب يتم تصميمها وفق حركة المبنى وارتفاعه والحمولة المطلوبة والتصميم الداخلي. تجمع أنظمتنا بين سلاسة الحركة، والتشغيل الهادئ، وكفاءة الطاقة، وتقنيات السلامة المطابقة للمعايير العالمية.">We provide complete passenger-elevator solutions tailored to each building's traffic, height, capacity, and interior design.</p><div className="service-points"><span data-en="Residential & commercial" data-ar="للمباني السكنية والتجارية">Residential & commercial</span><span data-en="Custom cabin finishes" data-ar="تشطيبات كبائن مخصصة">Custom cabin finishes</span><span data-en="European safety standards" data-ar="معايير سلامة أوروبية">European safety standards</span></div></div></article>
                    <article className="service reveal" tabIndex="0" role="button" aria-expanded="false"><span className="num">02</span>
                        <h3 data-en="Home & Platform Lifts" data-ar="مصاعد المنازل والمنصات">Home & Platform Lifts</h3>
                        <p data-en="Compact, accessible solutions shaped around comfort, space, and architectural intent." data-ar="حلول مدمجة وسهلة الاستخدام تراعي الراحة والمساحة والرؤية المعمارية.">Compact, accessible solutions shaped around comfort, space, and architectural intent.</p><span className="arrow">↗</span>
                        <div className="service-details"><p data-en="Elegant, space-efficient lifts for villas, duplexes, and accessible environments. Flexible installation options reduce structural work while providing comfortable access for families, seniors, and people of determination." data-ar="مصاعد أنيقة وموفّرة للمساحة للفلل والمنازل متعددة الطوابق وبيئات سهولة الوصول. تقلّل خيارات التركيب المرنة من الأعمال الإنشائية وتوفر حركة مريحة للعائلات وكبار السن وأصحاب الهمم.">Elegant, space-efficient lifts for villas, duplexes, and accessible environments.</p><div className="service-points"><span data-en="Minimal civil work" data-ar="أعمال إنشائية محدودة">Minimal civil work</span><span data-en="Wheelchair accessible" data-ar="مناسبة للكراسي المتحركة">Wheelchair accessible</span><span data-en="Quiet, compact systems" data-ar="أنظمة هادئة ومدمجة">Quiet, compact systems</span></div></div></article>
                    <article className="service reveal" tabIndex="0" role="button" aria-expanded="false"><span className="num">03</span>
                        <h3 data-en="Cargo & Car Lifts" data-ar="مصاعد البضائع والسيارات">Cargo & Car Lifts</h3>
                        <p data-en="Heavy-duty systems engineered for demanding industrial and automotive applications." data-ar="أنظمة عالية التحمل مصممة للتطبيقات الصناعية وحلول نقل السيارات.">Heavy-duty systems engineered for demanding industrial and automotive applications.</p><span className="arrow">↗</span>
                        <div className="service-details"><p data-en="Robust lifting platforms engineered for warehouses, factories, showrooms, parking facilities, and logistics operations. Capacities, cabin dimensions, doors, and controls are configured around the exact load and workflow." data-ar="منصات رفع متينة مصممة للمستودعات والمصانع وصالات السيارات ومواقف المركبات والعمليات اللوجستية. يتم تحديد الحمولة وأبعاد المقصورة والأبواب وأنظمة التحكم وفق طبيعة العمل والحمل الفعلي.">Robust lifting platforms engineered for warehouses, factories, showrooms, and parking facilities.</p><div className="service-points"><span data-en="High-load capacities" data-ar="حمولات عالية">High-load capacities</span><span data-en="Industrial-grade components" data-ar="مكونات بمواصفات صناعية">Industrial-grade components</span><span data-en="Custom platform sizes" data-ar="أحجام منصات مخصصة">Custom platform sizes</span></div></div></article>
                    <article className="service reveal" tabIndex="0" role="button" aria-expanded="false"><span className="num">04</span>
                        <h3 data-en="Service & Maintenance" data-ar="الخدمة والصيانة">Service & Maintenance</h3>
                        <p data-en="Responsive technical support and preventive care to protect uptime and performance." data-ar="دعم فني سريع وصيانة وقائية للحفاظ على استمرارية التشغيل والأداء.">Responsive technical support and preventive care to protect uptime and performance.</p><span className="arrow">↗</span>
                        <div className="service-details"><p data-en="Preventive maintenance, rapid fault diagnosis, genuine spare parts, and technical support that keep every system safe and available. Our service plans are structured around usage, equipment type, and the operating needs of each property." data-ar="صيانة وقائية، وتشخيص سريع للأعطال، وقطع غيار أصلية، ودعم فني يحافظ على سلامة الأنظمة واستمرارية عملها. يتم إعداد خطط الخدمة وفق معدل الاستخدام ونوع المعدات ومتطلبات تشغيل كل مبنى.">Preventive maintenance, rapid fault diagnosis, genuine spare parts, and technical support.</p><div className="service-points"><span data-en="Preventive inspections" data-ar="فحوصات وقائية دورية">Preventive inspections</span><span data-en="Rapid technical response" data-ar="استجابة فنية سريعة">Rapid technical response</span><span data-en="Genuine spare parts" data-ar="قطع غيار أصلية">Genuine spare parts</span></div></div></article>
                </div>
            </div>
        </section>

        <section className="partners" id="partners">
            <div className="container">
                <div className="section-no" data-en="03 — Global expertise, local care" data-ar="03 — خبرة عالمية، عناية محلية">03 — Global expertise, local care</div>
                <h2 className="reveal" data-en="Strong<br />partners." data-ar="شراكات<br />راسخة.">Strong<br />partners.</h2>
                <div className="partner-grid reveal">
                    <article className="partner">
                        <div className="partner-logo">ALOMEX</div>
                        <p data-en="Advanced elevator and lifting systems built to European safety and quality standards — from passenger and home elevators to platforms, dumbwaiters, cargo and construction lifts." data-ar="أنظمة مصاعد ورفع متقدمة وفق معايير السلامة والجودة الأوروبية؛ من مصاعد الركاب والمنازل إلى المنصات ومصاعد الطعام والبضائع والإنشاءات.">Advanced elevator and lifting systems built to European safety and quality standards — from passenger and home elevators to platforms, dumbwaiters, cargo and construction lifts.</p><span className="tag" data-en="Lifting solutions"
                            data-ar="حلول الرفع">Lifting solutions</span></article>
                    <article className="partner">
                        <div className="partner-logo">BEHNCKE</div>
                        <p data-en="Premium German pool technology and EVAstream counter-current systems, selected for quality, innovation, and dependable performance." data-ar="تقنيات ألمانية متميزة للمسابح وأنظمة EVAstream للسباحة عكس التيار، مختارة لجودتها وابتكارها وأدائها الموثوق.">Premium German pool technology and EVAstream counter-current systems, selected for quality, innovation, and dependable performance.</p><span className="tag" data-en="Pool technology" data-ar="تقنيات المسابح">Pool technology</span></article>
                </div>
            </div>
        </section>

        <section className="projects" id="projects">
            <div className="container">
                <div className="projects-head">
                    <div className="section-no" data-en="04 — Selected references" data-ar="04 — مشاريع مختارة">04 — Selected references</div>
                    <h2 className="reveal" data-en="Movement,<br />made visible." data-ar="حركةٌ<br />تُرى.">Movement,<br />made visible.</h2>
                </div>
                <div className="project-grid">
                    <article className="project reveal">
                        <div className="project-top"><span>01</span><span data-en="Residential" data-ar="سكني">Residential</span></div>
                        <div className="project-bottom">
                            <h3>Akatoria</h3>
                            <p data-en="Gelendzhik, Russia · 16 elevators" data-ar="غيليندزيك، روسيا · 16 مصعداً">Gelendzhik, Russia · 16 elevators</p>
                        </div>
                    </article>
                    <article className="project reveal">
                        <div className="project-top"><span>02</span><span data-en="Premium living" data-ar="سكن فاخر">Premium living</span></div>
                        <div className="project-bottom">
                            <h3>Obolon</h3>
                            <p data-en="Kyiv, Ukraine · twin towers" data-ar="كييف، أوكرانيا · برجان سكنيان">Kyiv, Ukraine · twin towers</p>
                        </div>
                    </article>
                    <article className="project reveal">
                        <div className="project-top"><span>03</span><span data-en="Automotive" data-ar="سيارات">Automotive</span></div>
                        <div className="project-bottom">
                            <h3>Ford Motor Co.</h3>
                            <p data-en="HADI car lift · 3,300 kg" data-ar="مصعد سيارات HADI · حمولة 3,300 كغ">HADI car lift · 3,300 kg</p>
                        </div>
                    </article>
                </div>
            </div>
        </section>

        <section className="values">
            <div className="container">
                <div className="values-grid">
                    <div>
                        <div className="section-no" data-en="05 — What guides us" data-ar="05 — ما الذي يقودنا">05 — What guides us</div>
                        <h2 className="reveal" data-en="Precision<br />with purpose." data-ar="دقةٌ<br />بهدف.">Precision<br />with purpose.</h2>
                    </div>
                    <div className="value-list reveal">
                        <div className="value" data-en="Customer service, without compromise" data-ar="خدمة عملاء بلا تنازلات">Customer service, without compromise</div>
                        <div className="value" data-en="Accuracy and transparency" data-ar="الدقة والشفافية">Accuracy and transparency</div>
                        <div className="value" data-en="Innovation with initiative" data-ar="الابتكار والمبادرة">Innovation with initiative</div>
                        <div className="value" data-en="Professionalism and flexibility" data-ar="الاحترافية والمرونة">Professionalism and flexibility</div>
                        <div className="value" data-en="Responsibility at every level" data-ar="المسؤولية في كل مستوى">Responsibility at every level</div>
                    </div>
                </div>
            </div>
        </section>

        <section className="cta" id="contact">
            <div className="eyebrow" data-en="Ready when you are" data-ar="جاهزون عندما تكون جاهزاً">Ready when you are</div>
            <h2 className="reveal" data-en="Let’s rise<br />together." data-ar="لنرتقِ<br />معاً.">Let’s rise<br />together.</h2>
            <div className="cta-links"><a className="pill" href="mailto:engtech@engtech.ae"><span>engtech@engtech.ae</span><span>↗</span></a><a className="pill" href="tel:+97192229262"><span>+971 9 222 9262</span><span>↗</span></a><a className="pill" href="https://www.google.com/maps/search/?api=1&amp;query=25.122706%2C56.3288326"
                    target="_blank" rel="noreferrer"><span data-en="Fujairah, UAE" data-ar="الفجيرة، الإمارات">Fujairah, UAE</span><span>↗</span></a></div>
            <footer className="footer"><span>© 2026 Engineering Technologies</span><span data-en="Building 1 · Shop 3 · 16 Buildings Complex" data-ar="مبنى 1 · محل 3 · مجمع 16 مبنى">Building 1 · Shop 3 · 16 Buildings Complex</span><a href="#top" data-en="Back to top ↑" data-ar="العودة للأعلى ↑">Back to top ↑</a></footer>
        </section>
    </main></>;
}

