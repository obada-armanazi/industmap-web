// بيانات محادثات المستخدم مع الموردين/المصانع — أسلوب رسائل مباشر (متل انستغرام)
// كل محادثة مربوطة بمورّد حقيقي من نفس قاعدة بيانات المنتجات (src/data/products.js)
// حتى يكون فيه تطابق كامل: نفس اسم المورد، نفس البلد، نفس المنتج المتفاوض عليه.
import { PRODUCTS } from './products'

// مورّد واحد فريد لكل اسم (بعض المنتجات بترجع لنفس المورد) — أول 8 موردين مختلفين
const uniqueSuppliers = []
const seen = new Set()
PRODUCTS.forEach((p) => {
  if (!seen.has(p.supplierName)) {
    seen.add(p.supplierName)
    uniqueSuppliers.push(p)
  }
})

// قاموس ترجمة مبسّط (Demo) — عبارات صناعية/تجارية شائعة بالعربي وترجمتها الإنجليزية.
// بيشتغل بأسلوب "ترجمة تلقائية" متل واتساب/انستغرام: بيحاول يطابق الجملة كاملة
// أو يبني ترجمة تقريبية من الكلمات المعروفة، وإلا بيرجع نص افتراضي معقول.
const PHRASE_DICT = {
  'مرحباً، هل هذا المنتج متوفر بكمية كبيرة؟': 'Hello, is this product available in large quantities?',
  'أهلاً بكم، نعم متوفر بكل الكميات. ما هي الكمية المطلوبة؟': 'Welcome, yes it is available in all quantities. What quantity do you need?',
  'نحتاج حوالي 500 قطعة شهرياً، هل يمكن تخفيض السعر؟': 'We need about 500 units per month, can you reduce the price?',
  'يمكننا تقديم خصم 8% على هذه الكمية مع شحن مجاني': 'We can offer an 8% discount on this quantity with free shipping',
  'ممتاز، هل يمكن إرسال صور إضافية للمنتج؟': 'Excellent, can you send additional photos of the product?',
  'بالتأكيد، سأرسل لكم الصور الآن': 'Sure, I will send you the photos now',
  'شكراً جزيلاً، سنتواصل معكم قريباً بخصوص الطلب': 'Thank you very much, we will contact you soon regarding the order',
  'بانتظار ردكم، ونحن جاهزون لتجهيز الطلب فوراً': 'We are waiting for your reply, and we are ready to prepare the order immediately',
}

const WORD_DICT = {
  مرحباً: 'Hello', أهلاً: 'Welcome', نعم: 'yes', متوفر: 'available',
  الكمية: 'the quantity', المطلوبة: 'required', خصم: 'discount', شحن: 'shipping',
  مجاني: 'free', صور: 'photos', المنتج: 'the product', شكراً: 'thank you',
  الطلب: 'the order', سعر: 'price', جودة: 'quality', ضمان: 'warranty',
}

// ترجمة تقريبية Demo: بتدوّر أول عن تطابق كامل بالقاموس، وإلا بتبني ترجمة كلمة-كلمة
// من القاموس المصغّر، وإلا بترجع نص عام يوضّح إنها ترجمة تلقائية (بدون خدمة خارجية حقيقية)
export const translateArabicToEnglish = (text) => {
  if (!text) return ''
  if (PHRASE_DICT[text]) return PHRASE_DICT[text]
  const words = text.split(/\s+/)
  const translated = words.map((w) => {
    const clean = w.replace(/[.,!؟،]/g, '')
    return WORD_DICT[clean] || null
  })
  if (translated.every((w) => w)) return translated.join(' ')
  return 'Translated message (auto)'
}

const buildThread = (p, i) => {
  const base = [
    { from: 'them', text: 'مرحباً، هل هذا المنتج متوفر بكمية كبيرة؟'.replace('هذا المنتج', p.name), time: '10:02' },
    { from: 'me', text: `أهلاً بكم، نعم متوفر بكل الكميات. ما هي الكمية المطلوبة؟`, time: '10:04' },
    { from: 'them', text: 'نحتاج حوالي 500 قطعة شهرياً، هل يمكن تخفيض السعر؟', time: '10:07' },
    { from: 'me', text: 'يمكننا تقديم خصم 8% على هذه الكمية مع شحن مجاني', time: '10:09' },
    { from: 'them', text: 'ممتاز، هل يمكن إرسال صور إضافية للمنتج؟', time: '10:12' },
    { from: 'me', text: 'بالتأكيد، سأرسل لكم الصور الآن', time: '10:12', image: p.image },
    { from: 'them', text: 'شكراً جزيلاً، سنتواصل معكم قريباً بخصوص الطلب', time: '10:15' },
  ]
  return base.map((m, idx) => ({
    id: `${p.id}-m${idx}`,
    from: m.from,
    text: m.text,
    time: m.time,
    image: m.image || null,
    seen: idx < base.length - (i % 3),
  }))
}

export const CONVERSATIONS = uniqueSuppliers.slice(0, 8).map((p, i) => {
  const thread = buildThread(p, i)
  const last = thread[thread.length - 1]
  return {
    id: p.id,
    supplierName: p.supplierName,
    avatarLetter: p.supplierName.charAt(0),
    productId: p.id,
    productName: p.name,
    productImage: p.image,
    originCountry: p.originCountry,
    originFlag: p.originFlag,
    online: i % 3 !== 0,
    unread: i % 4 === 0 ? 2 : 0,
    lastMessage: last.text,
    lastTime: last.time,
    messages: thread,
  }
})

export const getConversationById = (id) => CONVERSATIONS.find((c) => c.id === id) || null
