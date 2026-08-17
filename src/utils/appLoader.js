/**
 * ناقل بسيط لإظهار لودر التطبيق (AppLoader) من أي مكان بالتطبيق —
 * مش بس عند الضغط على رابط <a> حقيقي (متل ما App.jsx بيراقب أصلاً)،
 * بل كمان عند أي انتقال أو تغيير عن طريق navigate() برمجياً أو أي إجراء
 * تاني بدنا نعرض فيه اللودر (متل تغيير اللغة).
 *
 * الاستخدام: showAppLoader() — بيبعت custom event بيسمعله App.jsx.
 */
export const APP_LOADER_EVENT = 'app:show-loader'

export const showAppLoader = (duration = 320) => {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(APP_LOADER_EVENT, { detail: { duration } }))
}
