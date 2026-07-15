import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// base: '/' مناسب لو رح تحط دومين خاص (custom domain) على GitHub Pages.
// إذا رح تنشر بدون دومين خاص (يعني الموقع رح يصير على username.github.io/اسم-الـ-repo)
// لازم تغيّرها لـ '/اسم-الـ-repo/' وإلا الصور والـ CSS ما رح تشتغل صح.
export default defineConfig({
  base: '/',
  plugins: [react()],
})
