import { createBrowserRouter, Navigate } from 'react-router-dom'
import Splash from '../pages/Splash'
import Auth from '../pages/Auth/Auth'
import Home from '../pages/Home/Home'
import Search from '../pages/Search/Search'
import Chat from '../pages/Chat/Chat'
import NotFound from '../pages/NotFound'

export const router = createBrowserRouter([
  { path: '/', element: <Splash /> },
  { path: '/auth', element: <Auth /> },
  { path: '/home', element: <Home /> },
  { path: '/search', element: <Search /> },
  { path: '/chat', element: <Chat /> },
  { path: '*', element: <NotFound /> },
])
