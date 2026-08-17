import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// لسا ما في دومين خاص مربوط، فالموقع حالياً عم يتصفح من
// obada-armanazi.github.io/industmap-web/ — لازم base تطابق اسم الـ repo
// وإلا كل ملفات JS/CSS بترجع 404 وبتطلع صفحة بيضا.
// لما تحط دومين خاص لاحقاً (عبر Settings > Pages > Custom domain)، رجّعها لـ '/'.
export default defineConfig(({ mode }) => ({
    // محلياً نستخدم الجذر حتى تعمل روابط /auth و /rfq مباشرةً.
    // في production يبقى مسار GitHub Pages كما هو.
    base: mode === 'development' ? '/' : '/industmap-web/',
    plugins: [react()],
}))