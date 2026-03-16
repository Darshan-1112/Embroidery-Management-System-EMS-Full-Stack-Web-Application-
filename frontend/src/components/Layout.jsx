import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Layout({ user, onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false)

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Sidebar */}
      <Sidebar user={user} onLogout={onLogout} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-gray-900 border-b border-gray-800 px-6 py-3">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm text-gray-500">Dashboard</h2>
              <p className="text-xs text-gray-600">Live factory overview — Monday, 9 March 2026</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Admin Profile with Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-2 hover:bg-gray-800 px-2 py-1.5 rounded-lg transition"
                >
                  <div className="w-9 h-9 bg-yellow-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="text-white text-sm font-medium">{user.name}</p>
                    <p className="text-gray-500 text-xs">{user.role}</p>
                  </div>
                  <svg 
                    className={`w-4 h-4 text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50">
                    <button
                      onClick={() => {
                        setShowDropdown(false)
                        onLogout()
                      }}
                      className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-300 hover:bg-gray-700 rounded-lg transition"
                    >
                      <span className="text-xl">🚪</span>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-5">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
