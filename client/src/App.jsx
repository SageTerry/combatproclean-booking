import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import BookingForm   from './pages/BookingForm'
import Confirmation  from './pages/Confirmation'
import AdminLogin    from './pages/AdminLogin'
import Dashboard     from './pages/Dashboard'
import Bookings      from './pages/Bookings'
import Calendar      from './pages/Calendar'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar        from './components/Navbar'
import './index.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/"                  element={<BookingForm />} />
        <Route path="/confirmation/:id"  element={<Confirmation />} />
        <Route path="/admin/login"       element={<AdminLogin />} />

        {/* Protected admin routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Navbar />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/bookings"  element={<Bookings />} />
            <Route path="/admin/calendar"  element={<Calendar />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
