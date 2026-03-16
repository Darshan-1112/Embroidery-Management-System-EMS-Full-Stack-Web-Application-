import { Link, useLocation } from 'react-router-dom'

export default function Sidebar({ user, onLogout }) {
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/orders', icon: '📋', label: 'Job Orders' },
    { path: '/machines', icon: '⚙️', label: 'Machines' },
    { path: '/designs', icon: '🎨', label: 'Designs' },
    { path: '/employees', icon: '👥', label: 'Employees', adminOnly: true },
    { path: '/inventory', icon: '🧵', label: 'Inventory' },
    { path: '/invoices', icon: '💰', label: 'Billing', adminOnly: true },
    { path: '/logs', icon: '📝', label: 'Prod. Logs' },
    { path: '/analytics', icon: '📈', label: 'Analytics' },
  ]

  const filteredMenu = menuItems.filter(item => {
    if (item.adminOnly && user.role?.toLowerCase() !== 'admin') return false
    return true
  })

  return (
    <div className="w-56 bg-gray-900 border-r border-gray-800 min-h-screen flex flex-col sticky top-0 h-screen">
      {/* Logo */}
      <div className="p-4 border-b border-gray-800 flex-shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 bg-yellow-500 rounded-lg flex items-center justify-center">
            <span className="text-lg">🧵</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-yellow-500">EMS</h1>
            <p className="text-xs text-gray-500">FACTORY</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-hide">
        {filteredMenu.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg transition text-sm ${
              isActive(item.path)
                ? 'bg-yellow-500 text-black font-semibold'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-800 flex-shrink-0">
        <button
          onClick={onLogout}
          className="flex items-center space-x-2 px-3 py-2.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition w-full text-sm"
        >
          <span className="text-lg">🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  )
}
