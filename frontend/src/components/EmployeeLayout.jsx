import { useState } from 'react'
import EmployeeDashboard from '../pages/EmployeeDashboard'
import EmployeeSubmitLog from '../pages/EmployeeSubmitLog'
import EmployeeHistory from '../pages/EmployeeHistory'

export default function EmployeeLayout({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-8 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-xl">🧵</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-yellow-500">EMS</h1>
                <p className="text-xs text-gray-500">EMPLOYEE PORTAL</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <p className="text-white font-medium">{user.name}</p>
              <p className="text-xs text-gray-500">{user.role} · {user.shift} Shift</p>
            </div>
            <button
              onClick={onLogout}
              className="text-gray-400 hover:text-white px-4 py-2 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-2 border-b-2 transition ${
                activeTab === 'dashboard'
                  ? 'border-yellow-500 text-yellow-500'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              My Dashboard
            </button>
            <button
              onClick={() => setActiveTab('submit')}
              className={`py-4 px-2 border-b-2 transition ${
                activeTab === 'submit'
                  ? 'border-yellow-500 text-yellow-500'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              Submit Log
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-2 border-b-2 transition ${
                activeTab === 'history'
                  ? 'border-yellow-500 text-yellow-500'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              My History
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {activeTab === 'dashboard' && <EmployeeDashboard user={user} onLogout={onLogout} />}
        {activeTab === 'submit' && <EmployeeSubmitLog user={user} />}
        {activeTab === 'history' && <EmployeeHistory user={user} />}
      </main>
    </div>
  )
}
