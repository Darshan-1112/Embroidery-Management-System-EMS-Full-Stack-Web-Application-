import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import OperatorLogin from './pages/OperatorLogin'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import Machines from './pages/Machines'
import Designs from './pages/Designs'
import Employees from './pages/Employees'
import Inventory from './pages/Inventory'
import Invoices from './pages/Invoices'
import ProductionLogs from './pages/ProductionLogs'
import Analytics from './pages/Analytics'
import Layout from './components/Layout'
import EmployeeLayout from './components/EmployeeLayout'
import SupervisorLayout from './components/SupervisorLayout'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('ems_token')
    const userData = localStorage.getItem('ems_user')
    if (token && userData) {
      const parsedUser = JSON.parse(userData)
      // Normalize role to have consistent casing
      const normalizedUser = {
        ...parsedUser,
        role: parsedUser.role.charAt(0).toUpperCase() + parsedUser.role.slice(1).toLowerCase()
      }
      setUser(normalizedUser)
    }
  }, [])

  const handleLogin = (userData) => {
    // Normalize role to have consistent casing
    const normalizedUser = {
      ...userData,
      role: userData.role.charAt(0).toUpperCase() + userData.role.slice(1).toLowerCase()
    }
    setUser(normalizedUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('ems_token')
    localStorage.removeItem('ems_user')
    setUser(null)
  }

  return (
    <BrowserRouter>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1f2937',
            color: '#fff',
            border: '1px solid #374151',
          },
          success: {
            iconTheme: {
              primary: '#eab308',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/" 
          element={
            user ? (
              <Navigate to={
                user.role === 'Admin' ? '/dashboard' : 
                user.role === 'Supervisor' ? '/supervisor' : 
                '/employee'
              } />
            ) : (
              <LandingPage />
            )
          } 
        />
        <Route 
          path="/login" 
          element={
            user ? (
              <Navigate to={
                user.role === 'Admin' ? '/dashboard' : 
                user.role === 'Supervisor' ? '/supervisor' : 
                '/employee'
              } />
            ) : (
              <Login onLogin={handleLogin} />
            )
          } 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/employee" /> : <OperatorLogin />} 
        />

        {/* Supervisor Portal */}
        {user && user.role === 'Supervisor' && (
          <Route 
            path="/supervisor" 
            element={<SupervisorLayout user={user} onLogout={handleLogout} />} 
          />
        )}

        {/* Employee Portal */}
        {user && (user.role === 'Operator' || user.role === 'Employee') && (
          <Route 
            path="/employee" 
            element={<EmployeeLayout user={user} onLogout={handleLogout} />} 
          />
        )}

        {/* Admin Protected Routes */}
        {user && user.role === 'Admin' ? (
          <Route element={<Layout user={user} onLogout={handleLogout} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/machines" element={<Machines />} />
            <Route path="/designs" element={<Designs />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/logs" element={<ProductionLogs />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
        ) : (
          <Route 
            path="*" 
            element={
              <Navigate to={
                user ? (
                  user.role === 'Supervisor' ? '/supervisor' : '/employee'
                ) : '/'
              } />
            } 
          />
        )}
      </Routes>
    </BrowserRouter>
  )
}

export default App
