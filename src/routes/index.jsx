import { createBrowserRouter, Navigate } from 'react-router-dom'
import Splash from '../pages/Splash'
import Auth from '../pages/Auth/Auth'
import Home from '../pages/Home/Home'
import Search from '../pages/Search/Search'
import Chat from '../pages/Chat/Chat'
import NotFound from '../pages/NotFound'

// import.meta.env.BASE_URL mirrors the "base" set in vite.config.js.
// Must pass it as basename or react-router looks for routes without the
// repo subpath (/industmap-web/) and always falls through to 404.
export const router = createBrowserRouter(
    [
      { path: '/', element: <Splash /> },
      { path: '/auth', element: <Auth /> },
      { path: '/home', element: <Home /> },
      { path: '/search', element: <Search /> },
      { path: '/chat', element: <Chat /> },
      { path: '*', element: <NotFound /> },
        ],
  { basename: import.meta.env.BASE_URL }
  )
