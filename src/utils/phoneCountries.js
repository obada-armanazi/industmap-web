/**
 * بيانات الدول لحقلَي "رقم الهاتف" و"الدولة" بصفحات الدفع (Checkout الاشتراكات
 * وRFQCheckout) — ملف مشترك وحيد مشان أي صفحة دفع جديدة تستخدم نفس القائمة
 * ونفس منطق تنسيق الرقم المحلي، بدل ما تتكرر بكل ملف لحاله.
 */
export const circleFlag = (code) => `https://hatscripts.github.io/circle-flags/flags/${code}.svg`

export const PHONE_COUNTRIES = [
  { name: 'الجزائر', flagSrc: circleFlag('dz'), dial: '+213', groups: [3, 3, 3], placeholder: '551 234 567' },
  { name: 'البحرين', flagSrc: circleFlag('bh'), dial: '+973', groups: [4, 4], placeholder: '3600 1234' },
  { name: 'جزر القمر', flagSrc: circleFlag('km'), dial: '+269', groups: [3, 4], placeholder: '321 2345' },
  { name: 'جيبوتي', flagSrc: circleFlag('dj'), dial: '+253', groups: [2, 2, 2, 2], placeholder: '77 12 34 56' },
  { name: 'مصر', flagSrc: circleFlag('eg'), dial: '+20', groups: [2, 4, 4], placeholder: '10 1234 5678' },
  { name: 'العراق', flagSrc: circleFlag('iq'), dial: '+964', groups: [3, 3, 4], placeholder: '750 123 4567' },
  { name: 'الأردن', flagSrc: circleFlag('jo'), dial: '+962', groups: [1, 4, 4], placeholder: '7 9012 3456' },
  { name: 'الكويت', flagSrc: circleFlag('kw'), dial: '+965', groups: [4, 4], placeholder: '5000 1234' },
  { name: 'لبنان', flagSrc: circleFlag('lb'), dial: '+961', groups: [2, 3, 3], placeholder: '71 123 456' },
  { name: 'ليبيا', flagSrc: circleFlag('ly'), dial: '+218', groups: [2, 3, 4], placeholder: '91 123 4567' },
  { name: 'موريتانيا', flagSrc: circleFlag('mr'), dial: '+222', groups: [2, 2, 2, 2], placeholder: '22 34 56 78' },
  { name: 'المغرب', flagSrc: circleFlag('ma'), dial: '+212', groups: [1, 2, 2, 2, 2], placeholder: '6 12 34 56 78' },
  { name: 'عُمان', flagSrc: circleFlag('om'), dial: '+968', groups: [4, 4], placeholder: '9212 3456' },
  { name: 'فلسطين', flagSrc: circleFlag('ps'), dial: '+970', groups: [3, 3, 3], placeholder: '599 123 456' },
  { name: 'قطر', flagSrc: circleFlag('qa'), dial: '+974', groups: [4, 4], placeholder: '3312 3456' },
  { name: 'الإمارات', flagSrc: circleFlag('ae'), dial: '+971', groups: [2, 3, 4], placeholder: '50 123 4567' },
  { name: 'السعودية', flagSrc: circleFlag('sa'), dial: '+966', groups: [2, 3, 4], placeholder: '50 123 4567' },
  { name: 'الصومال', flagSrc: circleFlag('so'), dial: '+252', groups: [2, 3, 4], placeholder: '61 234 5678' },
  { name: 'السودان', flagSrc: circleFlag('sd'), dial: '+249', groups: [2, 3, 4], placeholder: '91 123 4567' },
  { name: 'سوريا', flagSrc: circleFlag('sy'), dial: '+963', groups: [3, 3, 3], placeholder: '944 123 456' },
  { name: 'تونس', flagSrc: circleFlag('tn'), dial: '+216', groups: [2, 3, 3], placeholder: '20 123 456' },
  { name: 'اليمن', flagSrc: circleFlag('ye'), dial: '+967', groups: [3, 3, 3], placeholder: '712 345 678' },
]

export const formatNationalPhone = (value, country) => {
  const digits = value.replace(/\D/g, '').slice(0, country.groups.reduce((total, size) => total + size, 0))
  let cursor = 0
  return country.groups.map((size) => {
    const group = digits.slice(cursor, cursor + size)
    cursor += size
    return group
  }).filter(Boolean).join(' ')
}
