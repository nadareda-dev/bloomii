import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './store/StoreContext.jsx'
import { Layout } from './components/Layout.jsx'

import Home from './pages/Home.jsx'
import ReadyBoxes from './pages/ReadyBoxes.jsx'
import BoxDetails from './pages/BoxDetails.jsx'
import Catalogue from './pages/Catalogue.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import SearchResults from './pages/SearchResults.jsx'
import ChooseBox from './pages/ChooseBox.jsx'
import MessagePage from './pages/MessagePage.jsx'
import Review from './pages/Review.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderPlaced from './pages/OrderPlaced.jsx'
import Orders from './pages/Orders.jsx'
import OrderDetails from './pages/OrderDetails.jsx'
import Favourites from './pages/Favourites.jsx'
import Profile from './pages/Profile.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import Forgot from './pages/Forgot.jsx'
import NotFound from './pages/NotFound.jsx'

{/*  scroll reset  */}
function ScrollToTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname, search])
  return null
}

{/*  auth gate  */}
function RequireAuth({ children }) {
  const { user } = useStore()
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  }
  return children
}

{/*  routes  */}
function AppRoutes() {
  return (
    <Routes>
      {/* browsing */}
      <Route path="/" element={<Home />} />
      <Route path="/ready" element={<ReadyBoxes />} />
      <Route path="/ready/:id" element={<BoxDetails />} />
      <Route path="/products" element={<Catalogue />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/search" element={<SearchResults />} />

      {/* building a box */}
      <Route path="/build/box" element={<ChooseBox />} />
      <Route path="/build/message" element={<MessagePage />} />
      <Route path="/review" element={<Review />} />

      {/* account */}
      <Route path="/favourites" element={<Favourites />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot" element={<Forgot />} />
      <Route
        path="/checkout"
        element={
          <RequireAuth>
            <Checkout />
          </RequireAuth>
        }
      />
      <Route
        path="/order/:id"
        element={
          <RequireAuth>
            <OrderDetails />
          </RequireAuth>
        }
      />
      <Route
        path="/orders"
        element={
          <RequireAuth>
            <Orders />
          </RequireAuth>
        }
      />
      <Route
        path="/order-placed/:id"
        element={
          <RequireAuth>
            <OrderPlaced />
          </RequireAuth>
        }
      />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <Profile />
          </RequireAuth>
        }
      />

      {/*  anything else  */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

{/*  app  */}
export default function App() {
  return (
    <HashRouter>
      <StoreProvider>
        <ScrollToTop />
        <Layout>
          <AppRoutes />
        </Layout>
      </StoreProvider>
    </HashRouter>
  )
}
