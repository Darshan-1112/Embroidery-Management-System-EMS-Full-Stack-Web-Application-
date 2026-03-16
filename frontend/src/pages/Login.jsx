import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../api/client'
import toast from 'react-hot-toast'

export default function Login({ onLogin }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('Admin')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await auth.login(email, password)
      const { token, employeeId, name, email: userEmail, role, shift } = response.data
      
      // Normalize role to have consistent casing (Admin, Operator, Supervisor)
      const normalizedRole = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
      
      // Map employeeId to id for consistency
      const userData = {
        id: employeeId,
        employeeId,
        name,
        email: userEmail,
        role: normalizedRole,
        shift
      }
      
      localStorage.setItem('ems_token', token)
      localStorage.setItem('ems_user', JSON.stringify(userData))
      
      onLogin(userData)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = (role) => {
    if (role === 'Admin') {
      setEmail('admin@ems.in')
      setPassword('admin123')
      setSelectedRole('Admin')
    } else if (role === 'Operator') {
      setEmail('operator@ems.in')
      setPassword('emp123')
      setSelectedRole('Operator')
    } else if (role === 'Supervisor') {
      setEmail('supervisor@ems.in')
      setPassword('sup123')
      setSelectedRole('Supervisor')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-yellow-500 rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🧵</span>
          </div>
          <h1 className="text-4xl font-bold text-yellow-500 mb-2">SIGN IN</h1>
          <p className="text-gray-400 text-sm">Access your EMS dashboard</p>
          <div className="w-16 h-1 bg-yellow-500 mx-auto mt-3"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              placeholder="you@ems.in"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In to Dashboard →'}
          </button>
        </form>

        <div className="mt-8">
          <p className="text-center text-gray-500 text-sm mb-4">QUICK DEMO LOGIN</p>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => handleDemoLogin('Admin')}
              className={`py-2 rounded text-sm transition ${
                selectedRole === 'Admin'
                  ? 'bg-yellow-500 text-black font-semibold'
                  : 'bg-gray-900 hover:bg-gray-700 border border-gray-700 text-gray-300'
              }`}
            >
              Admin
            </button>
            <button
              onClick={() => handleDemoLogin('Operator')}
              className={`py-2 rounded text-sm transition ${
                selectedRole === 'Operator'
                  ? 'bg-yellow-500 text-black font-semibold'
                  : 'bg-gray-900 hover:bg-gray-700 border border-gray-700 text-gray-300'
              }`}
            >
              Operator
            </button>
            <button
              onClick={() => handleDemoLogin('Supervisor')}
              className={`py-2 rounded text-sm transition ${
                selectedRole === 'Supervisor'
                  ? 'bg-yellow-500 text-black font-semibold'
                  : 'bg-gray-900 hover:bg-gray-700 border border-gray-700 text-gray-300'
              }`}
            >
              Supervisor
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm">
            No account?{' '}
            <button
              onClick={() => navigate('/register')}
              className="text-yellow-500 hover:text-yellow-400 font-medium"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
