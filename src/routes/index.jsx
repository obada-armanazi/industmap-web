import { createBrowserRouter, Navigate } from 'react-router-dom'
import Splash from '../pages/Splash'
import Auth from '../pages/Auth/Auth'
import Home from '../pages/Home/Home'
import Search from '../pages/Search/Search'
import Product from '../pages/Product/Product'
import Chat from '../pages/Chat/Chat'
import Messages from '../pages/Messages/Messages'
import Features from '../pages/Features/Features'
import Pricing from '../pages/Pricing/Pricing'
import Subscription from '../pages/Subscription/Subscription'
import AccountSettings from '../pages/Account/AccountSettings'
import Checkout from '../pages/Checkout/Checkout'
import ZiinaResult from '../pages/Checkout/ZiinaResult'
import NotFound from '../pages/NotFound'
import RFQ from '../pages/RFQ/RFQ'
import RFQLogistics from '../pages/RFQ/RFQLogistics'
import RFQSuccess from '../pages/RFQ/RFQSuccess'
import RFQOffers from '../pages/RFQ/RFQOffers'
import RFQChat from '../pages/RFQ/RFQChat'
import RFQCheckout from '../pages/RFQ/RFQCheckout'
import Orders from '../pages/Orders/Orders'
import Terms from '../pages/Terms'
import Welcome from '../pages/Welcome/Welcome'
import Onboarding from '../pages/Onboarding/Onboarding'
import { Favorites, ShoppingCart } from '../pages/Commerce/Commerce'

// import.meta.env.BASE_URL بيجيب نفس قيمة "base" من vite.config.js تلقائياً —
// لازم نمررها كـ basename وإلا react-router رح يفتش عن الروابط من غير مسار
// الـ repo (/industmap-web/) وما رح يلاقي أي route مطابق (404 دايماً).
export const router = createBrowserRouter(
  [
    { path: '/', element: <Splash /> },
    { path: '/auth', element: <Navigate to="/signup" replace /> },
    { path: '/login', element: <Auth /> },
    { path: '/signup', element: <Auth /> },
    { path: '/welcome', element: <Welcome /> },
    { path: '/onboarding', element: <Onboarding /> },
    { path: '/terms', element: <Terms /> },
    { path: '/home', element: <Home /> },
    { path: '/search', element: <Search /> },
    { path: '/product/:id', element: <Product /> },
    { path: '/favorites', element: <Favorites /> },
    { path: '/cart', element: <ShoppingCart /> },
    { path: '/rfq', element: <RFQ /> },
    { path: '/rfq/logistics', element: <RFQLogistics /> },
    { path: '/rfq/success', element: <RFQSuccess /> },
    { path: '/rfq/offers', element: <RFQOffers /> },
    { path: '/rfq/chat', element: <RFQChat /> },
    { path: '/rfq/checkout', element: <RFQCheckout /> },
    { path: '/orders', element: <Orders /> },
    { path: '/chat', element: <Chat /> },
    { path: '/messages', element: <Messages /> },
    { path: '/messages/:id', element: <Messages /> },
    { path: '/features', element: <Features /> },
    { path: '/pricing', element: <Pricing /> },
    { path: '/account/subscription', element: <Subscription /> },
    { path: '/account/settings', element: <AccountSettings /> },
    { path: '/account/checkout', element: <Checkout /> },
    { path: '/payment/ziina/:status', element: <ZiinaResult /> },
    { path: '*', element: <NotFound /> },
  ],
  { basename: import.meta.env.BASE_URL }
)
